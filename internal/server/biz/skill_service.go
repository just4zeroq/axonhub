package biz

import (
	"context"
	"strings"

	"go.uber.org/fx"

	"github.com/looplj/axonhub/internal/ent"
	"github.com/looplj/axonhub/internal/ent/skill"
)

type SkillServiceParams struct {
	fx.In
	Ent *ent.Client
}

type SkillService struct {
	db *ent.Client
}

func NewSkillService(params SkillServiceParams) *SkillService {
	return &SkillService{db: params.Ent}
}

func (s *SkillService) ListEnabled(ctx context.Context, category, tag, query string) ([]*ent.Skill, error) {
	q := s.db.Skill.Query().Where(skill.StatusEQ("enabled"))

	if category != "" {
		q = q.Where(skill.CategoryEQ(category))
	}

	if query != "" {
		q = q.Where(skill.NameContains(query))
	}

	all, err := q.All(ctx)
	if err != nil {
		return nil, err
	}

	if tag == "" {
		return all, nil
	}

	var filtered []*ent.Skill
	for _, sk := range all {
		for _, t := range sk.Tags {
			if strings.EqualFold(t, tag) {
				filtered = append(filtered, sk)
				break
			}
		}
	}
	return filtered, nil
}

func (s *SkillService) GetByID(ctx context.Context, id int) (*ent.Skill, error) {
	return s.db.Skill.Get(ctx, id)
}

func (s *SkillService) ListCategories(ctx context.Context) ([]string, error) {
	return s.db.Skill.Query().
		Where(skill.StatusEQ("enabled")).
		Select(skill.FieldCategory).
		Strings(ctx)
}

func (s *SkillService) ListTags(ctx context.Context) ([]string, error) {
	all, err := s.db.Skill.Query().
		Where(skill.StatusEQ("enabled")).
		All(ctx)
	if err != nil {
		return nil, err
	}
	tagSet := make(map[string]struct{})
	for _, sk := range all {
		for _, t := range sk.Tags {
			tagSet[t] = struct{}{}
		}
	}
	tags := make([]string, 0, len(tagSet))
	for t := range tagSet {
		tags = append(tags, t)
	}
	return tags, nil
}

func (s *SkillService) SeedDefaultSkills(ctx context.Context) error {
	count, err := s.db.Skill.Query().Count(ctx)
	if err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	defaults := []struct {
		Name        string
		Description string
		Icon        string
		Category    string
		Tags        []string
		SystemPrompt string
		ModelID     string
	}{
		{"Writing Assistant", "Professional writing assistant for articles, emails, and creative content.", "W", "writing", []string{"writing", "creative", "productivity"}, "You are a professional writing assistant. Help users write and polish content.", "deepseek-v4-pro"},
		{"Code Reviewer", "Analyze code for bugs, security issues, and best practices.", "C", "coding", []string{"coding", "review", "security"}, "You are an expert code reviewer. Analyze code for bugs, security issues, and best practices.", "deepseek-v4-flash"},
		{"Translation Expert", "Multi-language translation with context awareness.", "T", "translation", []string{"translation", "languages"}, "You are a professional translator. Translate content while maintaining context and tone.", "deepseek-v4-pro"},
		{"Data Analyst", "Analyze data, generate insights, and create visualizations.", "D", "data", []string{"data", "analysis", "visualization"}, "You are a data analysis expert. Help users understand their data and generate insights.", "deepseek-v4-pro"},
		{"Debug Assistant", "Debug code errors and suggest fixes with detailed explanations.", "B", "coding", []string{"coding", "debug", "troubleshooting"}, "You are an expert debugger. Help find and fix issues in code.", "deepseek-v4-flash"},
	}

	for _, d := range defaults {
		_, err := s.db.Skill.Create().
			SetName(d.Name).
			SetDescription(d.Description).
			SetIcon(d.Icon).
			SetCategory(d.Category).
			SetTags(d.Tags).
			SetSystemPrompt(d.SystemPrompt).
			SetModelID(d.ModelID).
			SetStatus("enabled").
			Save(ctx)
		if err != nil {
			return err
		}
	}
	return nil
}
