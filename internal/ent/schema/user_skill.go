package schema

import (
	"entgo.io/ent"
	"entgo.io/ent/schema/field"
	"entgo.io/ent/schema/index"

	"github.com/looplj/axonhub/internal/ent/schema/schematype"
)

type UserSkill struct {
	ent.Schema
}

func (UserSkill) Mixin() []ent.Mixin {
	return []ent.Mixin{
		TimeMixin{},
		schematype.SoftDeleteMixin{},
	}
}

func (UserSkill) Fields() []ent.Field {
	return []ent.Field{
		field.Int("user_id"),
		field.Int("skill_id"),
		field.Bool("enabled").Default(true),
	}
}

func (UserSkill) Indexes() []ent.Index {
	return []ent.Index{
		index.Fields("user_id", "skill_id", "deleted_at").Unique(),
	}
}
