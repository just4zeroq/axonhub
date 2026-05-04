package schema

import (
	"entgo.io/contrib/entgql"
	"entgo.io/ent"
	"entgo.io/ent/schema"
	"entgo.io/ent/schema/field"

	"github.com/looplj/axonhub/internal/ent/schema/schematype"
)

type TokenTransaction struct {
	ent.Schema
}

func (TokenTransaction) Mixin() []ent.Mixin {
	return []ent.Mixin{
		TimeMixin{},
		schematype.SoftDeleteMixin{},
	}
}

func (TokenTransaction) Fields() []ent.Field {
	return []ent.Field{
		field.Int("user_id"),
		field.Int64("amount"),       // positive=credit, negative=debit
		field.Int64("balance_snapshot"),
		field.String("type"),        // recharge / consume / admin_adjust
		field.String("ref_type").Optional().Nillable(),
		field.Int("ref_id").Optional().Nillable(),
	}
}

func (TokenTransaction) Annotations() []schema.Annotation {
	return []schema.Annotation{
		entgql.RelayConnection(),
	}
}
