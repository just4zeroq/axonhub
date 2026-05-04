package user

import (
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"go.uber.org/fx"

	"github.com/looplj/axonhub/internal/contexts"
	"github.com/looplj/axonhub/internal/ent"
	"github.com/looplj/axonhub/internal/ent/apikey"
	"github.com/looplj/axonhub/internal/ent/privacy"
	"github.com/looplj/axonhub/internal/objects"
	"github.com/looplj/axonhub/internal/server/biz"
)

type APIKeyHandlerParams struct {
	fx.In
	Ent *ent.Client
}

type APIKeyHandler struct {
	db *ent.Client
}

type CreateAPIKeyRequest struct {
	Name string `json:"name"`
}

type UpdateKeyStatusRequest struct {
	Status string `json:"status"`
}

func NewAPIKeyHandler(p APIKeyHandlerParams) *APIKeyHandler {
	return &APIKeyHandler{db: p.Ent}
}

func (h *APIKeyHandler) List(c *gin.Context) {
	u, ok := contexts.GetUser(c.Request.Context())
	if !ok || u == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	ctx := privacy.DecisionContext(c.Request.Context(), privacy.Allow)
	keys, err := h.db.APIKey.Query().
		Where(apikey.UserIDEQ(u.ID)).
		All(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, keys)
}

func (h *APIKeyHandler) Create(c *gin.Context) {
	u, ok := contexts.GetUser(c.Request.Context())
	if !ok || u == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	var req CreateAPIKeyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		req.Name = ""
	}

	name := strings.TrimSpace(req.Name)
	if name == "" {
		name = fmt.Sprintf("API Key %s", time.Now().Format("2006-01-02"))
	}

	keyStr, err := biz.GenerateAPIKey("ah")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate key: " + err.Error()})
		return
	}

	ctx := privacy.DecisionContext(c.Request.Context(), privacy.Allow)

	key, err := h.db.APIKey.Create().
		SetUserID(u.ID).
		SetKey(keyStr).
		SetName(name).
		SetType("user").
		SetScopes([]string{"read_channels", "write_requests"}).
		SetProfiles(&objects.APIKeyProfiles{}).
		Save(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, key)
}

func (h *APIKeyHandler) UpdateStatus(c *gin.Context) {
	u, ok := contexts.GetUser(c.Request.Context())
	if !ok || u == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	keyID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid key id"})
		return
	}

	var req UpdateKeyStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	if req.Status != "enabled" && req.Status != "disabled" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "status must be 'enabled' or 'disabled'"})
		return
	}

	ctx := privacy.DecisionContext(c.Request.Context(), privacy.Allow)

	// Verify the key belongs to the user
	existing, err := h.db.APIKey.Query().
		Where(apikey.ID(keyID), apikey.UserIDEQ(u.ID)).
		First(ctx)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "API key not found"})
		return
	}

	key, err := h.db.APIKey.UpdateOneID(existing.ID).
		SetStatus(apikey.Status(req.Status)).
		Save(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, key)
}

func (h *APIKeyHandler) Revoke(c *gin.Context) {
	u, ok := contexts.GetUser(c.Request.Context())
	if !ok || u == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	keyID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid key id"})
		return
	}

	ctx := privacy.DecisionContext(c.Request.Context(), privacy.Allow)

	// Verify the key belongs to the user
	existing, err := h.db.APIKey.Query().
		Where(apikey.ID(keyID), apikey.UserIDEQ(u.ID)).
		First(ctx)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "API key not found"})
		return
	}

	err = h.db.APIKey.DeleteOneID(existing.ID).Exec(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}
