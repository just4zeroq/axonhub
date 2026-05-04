package biz

import (
	"context"
	"fmt"

	"go.uber.org/fx"

	"github.com/looplj/axonhub/internal/ent"
	"github.com/looplj/axonhub/internal/ent/tokentransaction"
)

type TokenServiceParams struct {
	fx.In
	Ent *ent.Client
}

type TokenService struct {
	db *ent.Client
}

func NewTokenService(params TokenServiceParams) *TokenService {
	return &TokenService{db: params.Ent}
}

func (s *TokenService) DeductTokens(ctx context.Context, userID int, amount int64, refType string, refID int) error {
	if amount <= 0 {
		return fmt.Errorf("invalid deduction amount: %d", amount)
	}

	tx, err := s.db.Tx(ctx)
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()

	u, err := tx.User.Get(ctx, userID)
	if err != nil {
		return fmt.Errorf("get user: %w", err)
	}

	if u.TokenBalance < amount {
		return ErrInsufficientBalance
	}

	newBalance := u.TokenBalance - amount
	_, err = tx.User.UpdateOneID(userID).
		SetTokenBalance(newBalance).
		Save(ctx)
	if err != nil {
		return fmt.Errorf("update balance: %w", err)
	}

	_, err = tx.TokenTransaction.Create().
		SetUserID(userID).
		SetAmount(-amount).
		SetBalanceSnapshot(newBalance).
		SetType("consume").
		SetRefType(refType).
		SetRefID(refID).
		Save(ctx)
	if err != nil {
		return fmt.Errorf("record transaction: %w", err)
	}

	return tx.Commit()
}

func (s *TokenService) AddTokens(ctx context.Context, userID int, amount int64, txType string) error {
	if amount <= 0 {
		return fmt.Errorf("invalid amount: %d", amount)
	}

	tx, err := s.db.Tx(ctx)
	if err != nil {
		return fmt.Errorf("begin tx: %w", err)
	}
	defer tx.Rollback()

	u, err := tx.User.Get(ctx, userID)
	if err != nil {
		return fmt.Errorf("get user: %w", err)
	}

	newBalance := u.TokenBalance + amount
	_, err = tx.User.UpdateOneID(userID).
		SetTokenBalance(newBalance).
		Save(ctx)
	if err != nil {
		return fmt.Errorf("update balance: %w", err)
	}

	_, err = tx.TokenTransaction.Create().
		SetUserID(userID).
		SetAmount(amount).
		SetBalanceSnapshot(newBalance).
		SetType(txType).
		Save(ctx)
	if err != nil {
		return fmt.Errorf("record transaction: %w", err)
	}

	return tx.Commit()
}

func (s *TokenService) GetBalance(ctx context.Context, userID int) (int64, error) {
	u, err := s.db.User.Get(ctx, userID)
	if err != nil {
		return 0, fmt.Errorf("get user: %w", err)
	}
	return u.TokenBalance, nil
}

func (s *TokenService) GetTransactions(ctx context.Context, userID int, limit, offset int) ([]*ent.TokenTransaction, error) {
	return s.db.TokenTransaction.Query().
		Where(tokentransaction.UserIDEQ(userID)).
		Order(ent.Desc(tokentransaction.FieldCreatedAt)).
		Limit(limit).Offset(offset).
		All(ctx)
}
