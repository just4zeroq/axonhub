package schema

import (
	"entgo.io/ent"
	"entgo.io/ent/schema/field"

	"github.com/looplj/axonhub/internal/ent/schema/schematype"
)

type SharerApplication struct {
	ent.Schema
}

func (SharerApplication) Mixin() []ent.Mixin {
	return []ent.Mixin{
		TimeMixin{},
		schematype.SoftDeleteMixin{},
	}
}

func (SharerApplication) Fields() []ent.Field {
	return []ent.Field{
		field.Int("user_id").Optional().Nillable(),
		field.String("email"),
		field.String("telegram").Optional(),
		field.String("wechat").Optional(),
		field.String("phone").Optional(),
		field.Text("bio").Optional(),
		field.Text("motivation"),
		field.Enum("status").Values("pending", "approved", "rejected").Default("pending"),
	}
}
