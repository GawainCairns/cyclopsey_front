# Cyclopsey Backend API Reference

Base URL: `/cyclopsey`

## Response Format

Most endpoints return one of these envelopes:

```json
{ "success": true, "data": ... }
```

```json
{ "success": false, "message": "Error message" }
```

Common status codes:

- `200 OK` for successful reads, updates, and deletes
- `201 Created` for successful creates
- `400 Bad Request` for invalid ids or empty update payloads
- `401 Unauthorized` and `403 Forbidden` for admin-protected stats routes
- `404 Not Found` when a record does not exist
- `500 Internal Server Error` for unexpected failures

## Health And Test

### GET `/health`

Response:

```json
{ "status": "ok" }
```

### GET `/cyclopsey`

Response:

```json
{ "message": "Test route successful" }
```

## Users

### GET `/cyclopsey/users`

Returns all non-deleted users.

Response body:

```json
{ "success": true, "data": [ { "id": 1, "username": "alice" } ] }
```

### GET `/cyclopsey/users/:id`

Returns one non-deleted user by id.

Errors:

- `400` if `id` is not a positive integer
- `404` if the user does not exist or is deleted

### POST `/cyclopsey/users/login`

Looks up a user by email.

Request body:

```json
{ "email": "alice@example.com" }
```

Response when found:

```json
{ "success": true, "message": "Login successful", "data": { "id": 1, "email": "alice@example.com" } }
```

Errors:

- `400` if `email` is missing
- `404` if no matching non-deleted user exists

### POST `/cyclopsey/users`

Creates a user.

Request body fields:

- `username` required
- `name` optional
- `email` optional
- `description` optional
- `password_hash` required
- `permissions` optional object or JSON-compatible value

Example:

```json
{
  "username": "alice",
  "name": "Alice Example",
  "email": "alice@example.com",
  "description": "Admin user",
  "password_hash": "hashed-password",
  "permissions": { "admin": true }
}
```

Response:

```json
{ "success": true, "data": { "id": 1, "username": "alice" } }
```

### PUT `/cyclopsey/users/:id`

Updates any of these fields when present:

- `username`
- `name`
- `email`
- `description`
- `password_hash`
- `permissions`

Errors:

- `400` if `id` is invalid
- `400` if no updatable fields are provided
- `404` if the record no longer exists after update

### DELETE `/cyclopsey/users/:id`

Soft-deletes the user by setting `deleted_at`.

Response:

```json
{ "success": true }
```

## Surveys

### GET `/cyclopsey/survey`

Returns all non-deleted surveys.

### GET `/cyclopsey/survey/:id`

Returns one survey by id.

### POST `/cyclopsey/survey`

Creates a survey.

Request body fields:

- `created_by` optional user id
- `survey_status` optional, defaults to `draft`
- `code` optional, auto-generated when omitted
- `survey_title` required
- `description` optional

Example:

```json
{
  "created_by": 1,
  "survey_status": "public",
  "survey_title": "Customer Satisfaction",
  "description": "Quarterly feedback survey"
}
```

### PUT `/cyclopsey/survey/:id`

Updatable fields:

- `created_by`
- `survey_status`
- `code`
- `survey_title`
- `description`

### DELETE `/cyclopsey/survey/:id`

Soft-deletes the survey.

## Question Types

### GET `/cyclopsey/question-types`

Returns all question types.

### GET `/cyclopsey/question-types/:id`

Returns one question type by id.

### POST `/cyclopsey/question-types`

Request body:

```json
{ "question_type": "single_choice" }
```

### PUT `/cyclopsey/question-types/:id`

Request body:

```json
{ "question_type": "text" }
```

If `question_type` is missing, the API responds with `400` and `No fields to update`.

### DELETE `/cyclopsey/question-types/:id`

Deletes the question type row permanently.

## Questions

### GET `/cyclopsey/questions`

Returns all non-deleted questions.

### GET `/cyclopsey/questions/:id`

Returns one non-deleted question by id.

### POST `/cyclopsey/questions`

Request body fields:

- `survey_id` required
- `question_text` required
- `question_type_id` required
- `order_index` optional, defaults to `0`

Example:

```json
{
  "survey_id": 1,
  "question_text": "How satisfied are you?",
  "question_type_id": 1,
  "order_index": 1
}
```

### PUT `/cyclopsey/questions/:id`

Updatable fields:

- `survey_id`
- `question_text`
- `question_type_id`
- `order_index`

### DELETE `/cyclopsey/questions/:id`

Soft-deletes the question.

## Question Options

### GET `/cyclopsey/question-options`

Returns all non-deleted question options.

### GET `/cyclopsey/question-options/:id`

Returns one non-deleted option by id.

### POST `/cyclopsey/question-options`

Request body fields:

- `question_id` required
- `option_text` required
- `order_index` optional, defaults to `0`

Example:

```json
{
  "question_id": 1,
  "option_text": "Very satisfied",
  "order_index": 1
}
```

### PUT `/cyclopsey/question-options/:id`

Updatable fields:

- `question_id`
- `option_text`
- `order_index`

### DELETE `/cyclopsey/question-options/:id`

Soft-deletes the option.

## Survey Responses

### GET `/cyclopsey/survey-responses`

Returns all non-deleted survey response rows.

### GET `/cyclopsey/survey-responses/:id`

Returns one non-deleted survey response row.

### POST `/cyclopsey/survey-responses`

Request body fields:

- `survey_id` required
- `user_id` optional
- `is_anonymous` optional boolean, stored as `0` or `1`
- `anonymous_token` optional

Example:

```json
{
  "survey_id": 1,
  "user_id": 3,
  "is_anonymous": false,
  "anonymous_token": null
}
```

### PUT `/cyclopsey/survey-responses/:id`

Updatable fields:

- `survey_id`
- `user_id`
- `is_anonymous`
- `anonymous_token`

### DELETE `/cyclopsey/survey-responses/:id`

Soft-deletes the survey response.

## Question Responses

### GET `/cyclopsey/question-responses`

Returns all non-deleted question response rows.

### GET `/cyclopsey/question-responses/:id`

Returns one non-deleted question response row.

### POST `/cyclopsey/question-responses`

Request body fields:

- `question_id` required
- `question_type_id` optional
- `option_id` optional
- `survey_response_id` optional
- `response_text` optional

Example:

```json
{
  "question_id": 1,
  "question_type_id": 1,
  "option_id": 4,
  "survey_response_id": 10,
  "response_text": null
}
```

### PUT `/cyclopsey/question-responses/:id`

Updatable fields:

- `question_id`
- `question_type_id`
- `option_id`
- `survey_response_id`
- `response_text`

### DELETE `/cyclopsey/question-responses/:id`

Soft-deletes the response.

## Stats

All stats endpoints return `{ success: true, data: ... }` on success.

### GET `/cyclopsey/stats/surveys`

Optional query params:

- `from` in `YYYY-MM-DD`
- `to` in `YYYY-MM-DD`

Returns survey list with response counts.

### GET `/cyclopsey/stats/survey/:surveyId`

Optional query params:

- `from` in `YYYY-MM-DD`
- `to` in `YYYY-MM-DD`

Returns survey summary counts and metadata.

### GET `/cyclopsey/stats/survey/:surveyId/questions`

Optional query params:

- `from` in `YYYY-MM-DD`
- `to` in `YYYY-MM-DD`

Returns per-question stats for the survey.

### GET `/cyclopsey/stats/survey/:surveyId/question/:questionId`

Optional query params:

- `from` in `YYYY-MM-DD`
- `to` in `YYYY-MM-DD`

Returns stats for one question inside a survey.

### GET `/cyclopsey/stats/users`

Admin only.

Requires header:

- `X-User-Id: <admin user id>`

Returns user summary counts.

### GET `/cyclopsey/stats/users/list`

Admin only.

Query params:

- `page` optional, defaults to `1`
- `limit` optional, defaults to `20`, capped at `100`

Returns paginated user data.

### GET `/cyclopsey/stats/user/:userId`

Admin only.

Returns one user profile summary.

### GET `/cyclopsey/stats/dashboard`

Optional query params:

- `from` in `YYYY-MM-DD`
- `to` in `YYYY-MM-DD`

Returns aggregate dashboard counts.

## Notes

- Most collection endpoints return raw database rows inside `data`.
- Soft-deleted tables filter out rows where `deleted_at` is set.
- `question-types` uses hard deletes, while the other resource tables use soft deletes.