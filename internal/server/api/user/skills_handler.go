package user

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"go.uber.org/fx"

	"github.com/looplj/axonhub/internal/contexts"
	"github.com/looplj/axonhub/internal/server/biz"
)

type SkillsHandlerParams struct {
	fx.In
	SkillService        *biz.SkillService
	ConversationService *biz.ConversationService
	TokenService        *biz.TokenService
}

type SkillsHandler struct {
	skills *biz.SkillService
	convs  *biz.ConversationService
	tokens *biz.TokenService
}

func NewSkillsHandler(p SkillsHandlerParams) *SkillsHandler {
	return &SkillsHandler{
		skills: p.SkillService,
		convs:  p.ConversationService,
		tokens: p.TokenService,
	}
}

func (h *SkillsHandler) List(c *gin.Context) {
	category := c.Query("category")
	tag := c.Query("tag")
	query := c.Query("q")

	list, err := h.skills.ListEnabled(c.Request.Context(), category, tag, query)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, list)
}

func (h *SkillsHandler) Get(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid skill id"})
		return
	}
	skill, err := h.skills.GetByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "skill not found"})
		return
	}
	c.JSON(http.StatusOK, skill)
}

func (h *SkillsHandler) Categories(c *gin.Context) {
	cats, err := h.skills.ListCategories(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, cats)
}

func (h *SkillsHandler) Tags(c *gin.Context) {
	tags, err := h.skills.ListTags(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tags)
}

type ChatRequest struct {
	Messages []ChatMessage `json:"messages" binding:"required"`
}

type ChatMessage struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

func (h *SkillsHandler) Chat(c *gin.Context) {
	u, ok := contexts.GetUser(c.Request.Context())
	if !ok || u == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	skillID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid skill id"})
		return
	}

	skill, err := h.skills.GetByID(c.Request.Context(), skillID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "skill not found"})
		return
	}

	var req ChatRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	conv, err := h.convs.Create(c.Request.Context(), u.ID, "skill", skillID, skill.Name)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "create conversation failed"})
		return
	}

	for _, msg := range req.Messages {
		h.convs.AddMessage(c.Request.Context(), conv.ID, msg.Role, msg.Content, 0)
	}

	respContent := "[" + skill.Name + " response]"

	h.convs.AddMessage(c.Request.Context(), conv.ID, "assistant", respContent, 0)

	c.JSON(http.StatusOK, gin.H{
		"conversation_id": conv.ID,
		"message": gin.H{
			"role":    "assistant",
			"content": respContent,
		},
	})
}
