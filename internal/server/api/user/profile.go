package user

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"go.uber.org/fx"

	"github.com/looplj/axonhub/internal/contexts"
	"github.com/looplj/axonhub/internal/server/biz"
)

type ProfileHandlerParams struct {
	fx.In
	TokenService *biz.TokenService
}

type ProfileHandler struct {
	tokens *biz.TokenService
}

func NewProfileHandler(p ProfileHandlerParams) *ProfileHandler {
	return &ProfileHandler{tokens: p.TokenService}
}

func (h *ProfileHandler) GetProfile(c *gin.Context) {
	u, ok := contexts.GetUser(c.Request.Context())
	if !ok || u == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	balance, _ := h.tokens.GetBalance(c.Request.Context(), u.ID)
	c.JSON(http.StatusOK, gin.H{
		"user_id":       u.ID,
		"email":         u.Email,
		"nickname":      u.Nickname,
		"token_balance": balance,
	})
}

func (h *ProfileHandler) GetTokens(c *gin.Context) {
	u, ok := contexts.GetUser(c.Request.Context())
	if !ok || u == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	balance, _ := h.tokens.GetBalance(c.Request.Context(), u.ID)
	txns, _ := h.tokens.GetTransactions(c.Request.Context(), u.ID, 50, 0)
	c.JSON(http.StatusOK, gin.H{"balance": balance, "transactions": txns})
}

type RechargeRequest struct {
	Amount int64  `json:"amount" binding:"required,min=1"`
	Type   string `json:"type" binding:"required"`
}

func (h *ProfileHandler) Recharge(c *gin.Context) {
	u, ok := contexts.GetUser(c.Request.Context())
	if !ok || u == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	var req RechargeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.tokens.AddTokens(c.Request.Context(), u.ID, req.Amount, req.Type); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "recharge successful"})
}
