package api

import (
	"go.uber.org/fx"

	"github.com/looplj/axonhub/internal/server/api/user"
)

var Module = fx.Module("api",
	fx.Provide(NewOpenAIHandlers),
	fx.Provide(NewAnthropicHandlers),
	fx.Provide(NewGeminiHandlers),
	fx.Provide(NewAiSDKHandlers),
	fx.Provide(NewPlaygroundHandlers),
	fx.Provide(NewSystemHandlers),
	fx.Provide(NewAuthHandlers),
	fx.Provide(NewAPIKeyHandlers),
	fx.Provide(NewJinaHandlers),
	fx.Provide(NewDoubaoHandlers),
	fx.Provide(NewCodexHandlers),
	fx.Provide(NewClaudeCodeHandlers),
	fx.Provide(NewAntigravityHandlers),
	fx.Provide(NewCopilotHandlers),
	fx.Provide(NewRequestContentHandlers),
	fx.Provide(NewOIDCHandlers),
	fx.Provide(NewRequestPreviewHandlers),
	fx.Provide(user.NewAuthHandler),
	fx.Provide(user.NewProfileHandler),
	fx.Provide(user.NewAPIKeyHandler),
	fx.Provide(user.NewSkillsHandler),
	fx.Provide(user.NewConversationsHandler),
		fx.Provide(user.NewModelsHandler),
		fx.Provide(user.NewSharerHandler),
	fx.Invoke(initLogger),
)
