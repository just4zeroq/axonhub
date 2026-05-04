package middleware

import (
	"fmt"
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/looplj/axonhub/internal/contexts"
	"github.com/looplj/axonhub/internal/server/biz"
)

func WithUserJWTAuth(platformAuth *biz.PlatformAuthService) gin.HandlerFunc {
	return func(c *gin.Context) {
		token, err := ExtractAPIKeyFromRequest(c.Request, &APIKeyConfig{
			Headers:       []string{"Authorization"},
			RequireBearer: true,
		})
		if err != nil {
			AbortWithError(c, http.StatusUnauthorized, fmt.Errorf("missing or invalid authorization header"))
			return
		}

		user, err := platformAuth.ValidateToken(c.Request.Context(), token)
		if err != nil {
			AbortWithError(c, http.StatusUnauthorized, fmt.Errorf("token validation failed: %w", err))
			return
		}

		ctx := contexts.WithUser(c.Request.Context(), user)
		c.Request = c.Request.WithContext(ctx)
		c.Next()
	}
}
