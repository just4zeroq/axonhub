package user

import (
	"fmt"
	"net/http"

	"github.com/gin-gonic/gin"
	"go.uber.org/fx"

	"github.com/looplj/axonhub/internal/contexts"
	"github.com/looplj/axonhub/internal/ent"
	"github.com/looplj/axonhub/internal/ent/privacy"
)

type SharerHandlerParams struct {
	fx.In
	Ent *ent.Client
}

type SharerHandler struct {
	db *ent.Client
}

type SharerApplyRequest struct {
	Email      string `json:"email"`
	Telegram   string `json:"telegram"`
	Wechat     string `json:"wechat"`
	Phone      string `json:"phone"`
	Bio        string `json:"bio"`
	Motivation string `json:"motivation"`
}

func NewSharerHandler(p SharerHandlerParams) *SharerHandler {
	return &SharerHandler{db: p.Ent}
}

func (h *SharerHandler) Apply(c *gin.Context) {
	var req SharerApplyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request: " + err.Error()})
		return
	}

	if req.Email == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "email is required"})
		return
	}
	if req.Motivation == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "motivation is required"})
		return
	}

	ctx := privacy.DecisionContext(c.Request.Context(), privacy.Allow)

	// Associate with logged-in user if available
	var userID *int
	u, ok := contexts.GetUser(c.Request.Context())
	if ok && u != nil {
		uid := u.ID
		userID = &uid
	}

	app, err := h.db.SharerApplication.Create().
		SetNillableUserID(userID).
		SetEmail(req.Email).
		SetNillableTelegram(stringPtr(req.Telegram)).
		SetNillableWechat(stringPtr(req.Wechat)).
		SetNillablePhone(stringPtr(req.Phone)).
		SetNillableBio(stringPtr(req.Bio)).
		SetMotivation(req.Motivation).
		Save(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": fmt.Sprintf("failed to submit application: %v", err)})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "application submitted successfully",
		"id":      app.ID,
	})
}

func stringPtr(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}
