package biz

import (
	"context"
	"fmt"

	"go.uber.org/fx"

	"github.com/looplj/axonhub/internal/ent"
	"github.com/looplj/axonhub/internal/ent/conversation"
	"github.com/looplj/axonhub/internal/ent/message"
)

type ConversationServiceParams struct {
	fx.In
	Ent *ent.Client
}

type ConversationService struct {
	db *ent.Client
}

func NewConversationService(params ConversationServiceParams) *ConversationService {
	return &ConversationService{db: params.Ent}
}

func (s *ConversationService) Create(ctx context.Context, userID int, targetType string, targetID int, title string) (*ent.Conversation, error) {
	return s.db.Conversation.Create().
		SetUserID(userID).
		SetTargetType(targetType).
		SetTargetID(targetID).
		SetTitle(title).
		Save(ctx)
}

func (s *ConversationService) AddMessage(ctx context.Context, convID int, role, content string, tokenUsage int) (*ent.Message, error) {
	return s.db.Message.Create().
		SetConversationID(convID).
		SetRole(role).
		SetContent(content).
		SetTokenUsage(tokenUsage).
		Save(ctx)
}

func (s *ConversationService) ListByUser(ctx context.Context, userID int) ([]*ent.Conversation, error) {
	return s.db.Conversation.Query().
		Where(conversation.UserIDEQ(userID)).
		Order(ent.Desc(conversation.FieldUpdatedAt)).
		All(ctx)
}

func (s *ConversationService) GetMessages(ctx context.Context, convID int) ([]*ent.Message, error) {
	return s.db.Message.Query().
		Where(message.ConversationIDEQ(convID)).
		Order(ent.Asc(message.FieldCreatedAt)).
		All(ctx)
}

func (s *ConversationService) Delete(ctx context.Context, id int) error {
	return s.db.Conversation.DeleteOneID(id).Exec(ctx)
}

func (s *ConversationService) GetByID(ctx context.Context, id int) (*ent.Conversation, error) {
	c, err := s.db.Conversation.Get(ctx, id)
	if err != nil {
		if ent.IsNotFound(err) {
			return nil, fmt.Errorf("conversation not found: %w", err)
		}
		return nil, fmt.Errorf("get conversation: %w", err)
	}
	return c, nil
}
