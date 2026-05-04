package schema

import (
	"entgo.io/contrib/entgql"
	"entgo.io/ent"
	"entgo.io/ent/schema"
	"entgo.io/ent/schema/field"

	"github.com/looplj/axonhub/internal/ent/schema/schematype"
)

type Skill struct {
	ent.Schema
}

func (Skill) Mixin() []ent.Mixin {
	return []ent.Mixin{
		TimeMixin{},
		schematype.SoftDeleteMixin{},
	}
}

func (Skill) Fields() []ent.Field {
	return []ent.Field{
		field.String("name"),
		field.Text("description").Default(""),
		field.String("icon").Default(""),
		field.Text("system_prompt"),
		field.String("category").Default(""),
		field.Strings("tags").Optional(),
		field.String("model_id").Optional().Nillable(),
		field.String("status").Default("enabled"),
		field.Int("created_by").Optional(),
	}
}

func (Skill) Annotations() []schema.Annotation {
	return []schema.Annotation{
		entgql.RelayConnection(),
	}
}
