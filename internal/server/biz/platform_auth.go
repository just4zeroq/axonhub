package biz

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"go.uber.org/fx"
	"golang.org/x/crypto/bcrypt"

	"github.com/looplj/axonhub/internal/ent"
	"github.com/looplj/axonhub/internal/ent/privacy"
	"github.com/looplj/axonhub/internal/ent/role"
	"github.com/looplj/axonhub/internal/ent/schema/schematype"
	"github.com/looplj/axonhub/internal/ent/user"
	"github.com/looplj/axonhub/internal/pkg/xerrors"
)

var (
	ErrPlatformUserNotFound = errors.New("platform user not found")
	ErrInvalidCredentials   = errors.New("invalid credentials")
	ErrInvalidPlatformToken = errors.New("invalid or expired token")
	ErrInsufficientBalance  = errors.New("insufficient token balance")
)

type PlatformAuthServiceParams struct {
	fx.In
	Ent *ent.Client
}

type PlatformAuthService struct {
	db        *ent.Client
	secretKey string
}

func NewPlatformAuthService(params PlatformAuthServiceParams) *PlatformAuthService {
	key := sha256.Sum256([]byte("axonhub-platform-jwt-dev-key-2026"))
	return &PlatformAuthService{db: params.Ent, secretKey: hex.EncodeToString(key[:])}
}

func (s *PlatformAuthService) Register(ctx context.Context, email, password, nickname string) (*ent.User, error) {
	regCtx := privacy.DecisionContext(ctx, privacy.Allow)

	exists, err := s.db.User.Query().
		Where(user.EmailEQ(email)).
		Exist(schematype.SkipSoftDelete(regCtx))
	if err != nil {
		return nil, fmt.Errorf("check existence: %w", err)
	}
	if exists {
		return nil, xerrors.DuplicateNameError("user", email)
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, fmt.Errorf("hash password: %w", err)
	}

	u, err := s.db.User.Create().
		SetEmail(email).
		SetPassword(string(hash)).
		SetNickname(nickname).
		Save(regCtx)
	if err != nil {
		return nil, fmt.Errorf("create user: %w", err)
	}

	userRole, err := s.db.Role.Query().Where(role.NameEQ("user")).Only(regCtx)
	if err != nil {
		if ent.IsNotFound(err) {
			userRole, err = s.db.Role.Create().SetName("user").Save(regCtx)
			if err != nil {
				return nil, fmt.Errorf("create user role: %w", err)
			}
		} else {
			return nil, fmt.Errorf("query user role: %w", err)
		}
	}

	_, err = s.db.UserRole.Create().SetUserID(u.ID).SetRoleID(userRole.ID).Save(regCtx)
	if err != nil {
		return nil, fmt.Errorf("assign user role: %w", err)
	}

	return u, nil
}

func (s *PlatformAuthService) Login(ctx context.Context, email, password string) (string, *ent.User, error) {
	u, err := s.db.User.Query().
		Where(user.EmailEQ(email)).
		First(schematype.SkipSoftDelete(privacy.DecisionContext(ctx, privacy.Allow)))
	if err != nil {
		if ent.IsNotFound(err) {
			return "", nil, ErrInvalidCredentials
		}
		return "", nil, fmt.Errorf("query user: %w", err)
	}

	if err := bcrypt.CompareHashAndPassword([]byte(u.Password), []byte(password)); err != nil {
		return "", nil, ErrInvalidCredentials
	}

	token, err := s.generateToken(u.ID)
	if err != nil {
		return "", nil, fmt.Errorf("generate token: %w", err)
	}

	return token, u, nil
}

func (s *PlatformAuthService) ValidateToken(ctx context.Context, tokenString string) (*ent.User, error) {
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (any, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return []byte(s.secretKey), nil
	})
	if err != nil {
		return nil, fmt.Errorf("%w: %v", ErrInvalidPlatformToken, err)
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok || !token.Valid {
		return nil, fmt.Errorf("%w: invalid claims", ErrInvalidPlatformToken)
	}

	userID, ok := claims["user_id"].(float64)
	if !ok {
		return nil, fmt.Errorf("%w: missing user_id", ErrInvalidPlatformToken)
	}

	u, err := s.db.User.Get(privacy.DecisionContext(ctx, privacy.Allow), int(userID))
	if err != nil {
		if ent.IsNotFound(err) {
			return nil, ErrPlatformUserNotFound
		}
		return nil, fmt.Errorf("get user: %w", err)
	}
	return u, nil
}

func (s *PlatformAuthService) GetUserByID(ctx context.Context, id int) (*ent.User, error) {
	u, err := s.db.User.Get(ctx, id)
	if err != nil {
		if ent.IsNotFound(err) {
			return nil, ErrPlatformUserNotFound
		}
		return nil, fmt.Errorf("get user: %w", err)
	}
	return u, nil
}

func (s *PlatformAuthService) generateToken(userID int) (string, error) {
	now := time.Now()
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": userID,
		"source":  "platform",
		"iat":     now.Unix(),
		"exp":     now.Add(7 * 24 * time.Hour).Unix(),
	})
	return token.SignedString([]byte(s.secretKey))
}
