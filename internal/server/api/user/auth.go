package user

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"go.uber.org/fx"

	"github.com/looplj/axonhub/internal/contexts"
	"github.com/looplj/axonhub/internal/server/biz"
)

type AuthHandlerParams struct {
	fx.In
	PlatformAuth *biz.PlatformAuthService
}

type AuthHandler struct {
	auth *biz.PlatformAuthService
}

func NewAuthHandler(p AuthHandlerParams) *AuthHandler {
	return &AuthHandler{auth: p.PlatformAuth}
}

type RegisterRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
	Nickname string `json:"nickname"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

func (h *AuthHandler) Register(c *gin.Context) {
	var req RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	nickname := req.Nickname
	if nickname == "" {
		nickname = req.Email[:strings.Index(req.Email, "@")]
	}

	user, err := h.auth.Register(c.Request.Context(), req.Email, req.Password, nickname)
	if err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"id": user.ID, "email": user.Email, "nickname": user.Nickname})
}

func (h *AuthHandler) Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	token, user, err := h.auth.Login(c.Request.Context(), req.Email, req.Password)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid email or password"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"token": token,
		"user": gin.H{
			"id":            user.ID,
			"email":         user.Email,
			"nickname":      user.Nickname,
			"avatar":        user.Avatar,
			"token_balance": user.TokenBalance,
		},
	})
}

func (h *AuthHandler) Me(c *gin.Context) {
	u, ok := contexts.GetUser(c.Request.Context())
	if !ok || u == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"id":            u.ID,
		"email":         u.Email,
		"nickname":      u.Nickname,
		"avatar":        u.Avatar,
		"token_balance": u.TokenBalance,
	})
}
