//go:build ignore

package main

import (
	"log"
	"path/filepath"

	"entgo.io/contrib/entgql"
	"entgo.io/ent/entc"
	"entgo.io/ent/entc/gen"
	"entgo.io/ent/schema/field"
	"github.com/looplj/axonhub/internal/pkg/xfile"
)

func main() {
	ex, err := entgql.NewExtension(
		entgql.WithConfigPath("../server/gql/gqlgen.yml"),
		entgql.WithSchemaGenerator(),
		entgql.WithSchemaPath("ent.graphql"),
		entgql.WithWhereInputs(true),
		entgql.WithNodeDescriptor(true),
		entgql.WithRelaySpec(true),
	)
	if err != nil {
		log.Fatalf("creating entgql extension: %v", err)
	}
	opts := []entc.Option{
		entc.FeatureNames("intercept", "schema/snapshot", "sql/upsert", "sql/modifier", "entql", "privacy"),
		entc.Extensions(ex),
	}
	if err := entc.Generate(filepath.Join(xfile.CurDir(), "schema"), &gen.Config{
		IDType: field.Int("id").Annotations(
			entgql.Skip(entgql.SkipWhereInput),
		).Descriptor().Info,
	}, opts...); err != nil {
		log.Fatalf("running ent codegen: %v", err)
	}
}
