package user

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"go.uber.org/fx"

	"github.com/looplj/axonhub/internal/ent"
	"github.com/looplj/axonhub/internal/ent/model"
	"github.com/looplj/axonhub/internal/ent/privacy"
)

type ModelsHandlerParams struct {
	fx.In
	Ent *ent.Client
}

type ModelsHandler struct {
	db *ent.Client
}

func NewModelsHandler(p ModelsHandlerParams) *ModelsHandler {
	return &ModelsHandler{db: p.Ent}
}

type ModelResponse struct {
	ID          int                    `json:"id"`
	Name        string                 `json:"name"`
	ModelID     string                 `json:"model_id"`
	Developer   string                 `json:"developer"`
	Type        string                 `json:"type"`
	Icon        string                 `json:"icon"`
	Description string                 `json:"description"`
	Context     int                    `json:"context"`
	Output      int                    `json:"output"`
	Reasoning   bool                   `json:"reasoning"`
	Vision      bool                   `json:"vision"`
	Modalities  map[string][]string    `json:"modalities"`
	Cost        map[string]float64     `json:"cost"`
}

func (h *ModelsHandler) List(c *gin.Context) {
	ctx := privacy.DecisionContext(c.Request.Context(), privacy.Allow)

	modType := c.Query("type")
	developer := c.Query("developer")
	query := c.Query("q")
	minContext := c.Query("min_context")
	hasReasoning := c.Query("reasoning")

	q := h.db.Model.Query().Where(model.StatusEQ("enabled"))

	if modType != "" {
		q = q.Where(model.TypeEQ(model.Type(modType)))
	}
	if developer != "" {
		q = q.Where(model.DeveloperEQ(developer))
	}
	if query != "" {
		q = q.Where(model.NameContains(query))
	}

	all, err := q.All(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	resp := make([]ModelResponse, 0, len(all))
	for _, m := range all {
		card := m.ModelCard
		if card == nil {
			continue
		}

		if minContext != "" {
			if mc := parseInt(minContext); mc > 0 && card.Limit.Context < mc {
				continue
			}
		}
		if hasReasoning == "true" && !card.Reasoning.Supported {
			continue
		}
		if hasReasoning == "false" && card.Reasoning.Supported {
			continue
		}

		resp = append(resp, ModelResponse{
			ID:          m.ID,
			Name:        m.Name,
			ModelID:     m.ModelID,
			Developer:   m.Developer,
			Type:        string(m.Type),
			Icon:        m.Icon,
			Description: func() string { if m.Remark != nil { return *m.Remark }; return "" }(),
			Context:     card.Limit.Context,
			Output:      card.Limit.Output,
			Reasoning:   card.Reasoning.Supported,
			Vision:      card.Vision,
			Modalities: map[string][]string{
				"input":  card.Modalities.Input,
				"output": card.Modalities.Output,
			},
			Cost: map[string]float64{
				"input":      card.Cost.Input,
				"output":     card.Cost.Output,
				"cacheRead":  card.Cost.CacheRead,
				"cacheWrite": card.Cost.CacheWrite,
			},
		})
	}

	c.JSON(http.StatusOK, resp)
}

func (h *ModelsHandler) Developers(c *gin.Context) {
	ctx := privacy.DecisionContext(c.Request.Context(), privacy.Allow)
	devs, err := h.db.Model.Query().
		Where(model.StatusEQ("enabled")).
		Select(model.FieldDeveloper).
		Strings(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	dedup := make(map[string]struct{})
	unique := make([]string, 0)
	for _, d := range devs {
		if d == "" {
			continue
		}
		if _, ok := dedup[d]; !ok {
			dedup[d] = struct{}{}
			unique = append(unique, d)
		}
	}
	c.JSON(http.StatusOK, unique)
}

func parseInt(s string) int {
	n := 0
	for _, ch := range strings.TrimSpace(s) {
		if ch < '0' || ch > '9' {
			break
		}
		n = n*10 + int(ch-'0')
	}
	return n
}
