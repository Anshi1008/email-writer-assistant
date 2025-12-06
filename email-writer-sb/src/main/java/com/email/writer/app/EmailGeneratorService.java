

package com.email.writer.app;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Service
public class EmailGeneratorService {

    
    private final WebClient webclient;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

   
 public EmailGeneratorService() {
        this.webclient = WebClient.builder().build();  // no constructor arg
    }
    public String generateEmailReply(EmailRequest emailRequest) {
        // 1. Build the prompt
        String prompt = buildPrompt(emailRequest);

        // 2. Build request body
        Map<String, Object> requestBody = Map.of(
            "contents", new Object[]{
                Map.of(
                    "parts", new Object[]{
                        Map.of("text", prompt)
                    }
                )
            }
        );

        // 3. Call Gemini API and get raw JSON string
        String response = webclient.post()
                .uri(geminiApiUrl + "?key=" + geminiApiKey)
                .header("Content-Type", "application/json")
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)   // <-- Get JSON string
                .block();

        return extractResponseContent(response);
    }

    private String extractResponseContent(String response) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(response);

            // TODO: adjust this path to match the exact Gemini JSON response
            // Example: candidates[0].content.parts[0].text
            JsonNode candidate0 = rootNode.path("candidates").get(0);
            JsonNode content = candidate0.path("content");
            JsonNode parts0 = content.path("parts").get(0);
            return parts0.path("text").asText();

        } catch (Exception e) {
            return "Error processing response: " + e.getMessage();
        }
    }


// private String buildPrompt(EmailRequest emailRequest) {
//     StringBuilder prompt = new StringBuilder();

//     prompt.append("You are an AI email assistant.\n");
//     prompt.append("Write a clear and natural REPLY to the email below.\n");
//     prompt.append("Important rules:\n");
//     prompt.append("1. Directly reply to the message's content.\n");
//     prompt.append("2. Do NOT write a generic template.\n");
//     prompt.append("3. Reference specific words or context from the user's email.\n");
//     prompt.append("4. Use a ");
//     prompt.append(emailRequest.getTone() == null || emailRequest.getTone().isBlank() 
//         ? "neutral" 
//         : emailRequest.getTone().toLowerCase());
//     prompt.append(" tone.\n");
//     prompt.append("5. Give both a Subject line and the full email body.\n");
//     prompt.append("6. Do NOT write explanations.\n\n");

//     prompt.append("Original email message:\n");
//     prompt.append("\"").append(emailRequest.getEmailContent()).append("\"");
//     prompt.append("\n\nWrite the reply email:");

//     return prompt.toString();
// }

private String buildPrompt(EmailRequest emailRequest) {
    String mode = emailRequest.getMode();
    if (mode == null || mode.isBlank()) {
        mode = "reply";
    }
    mode = mode.toLowerCase();

    String tone = (emailRequest.getTone() == null || emailRequest.getTone().isBlank())
            ? "neutral"
            : emailRequest.getTone().toLowerCase();

    String originalEmail = emailRequest.getEmailContent();

    StringBuilder prompt = new StringBuilder();

    switch (mode) {
        case "summary":
            prompt.append("You are an AI email assistant.\n");
            prompt.append("Summarize the following email.\n");
            prompt.append("Rules:\n");
            prompt.append("1. Give 3–5 bullet points.\n");
            prompt.append("2. Capture the main purpose, key details, and any requested actions.\n");
            prompt.append("3. Use very clear and simple language.\n");
            prompt.append("4. Do NOT add your own assumptions.\n\n");

            prompt.append("Original email message:\n");
            prompt.append("\"").append(originalEmail).append("\"");
            prompt.append("\n\nWrite only the bullet-point summary:");
            break;

        case "draft":
            prompt.append("You are an AI email assistant.\n");
            prompt.append("Write a NEW EMAIL DRAFT based on the context of the email below.\n");
            prompt.append("Rules:\n");
            prompt.append("1. Write in a ").append(tone).append(" tone.\n");
            prompt.append("2. Assume the user wants to start a new email about the same topic.\n");
            prompt.append("3. Include a Subject line and the full email body.\n");
            prompt.append("4. Be clear and concise.\n");
            prompt.append("5. Do NOT add explanations outside the email.\n\n");

            prompt.append("Context email message:\n");
            prompt.append("\"").append(originalEmail).append("\"");
            prompt.append("\n\nWrite the new email draft:");
            break;

        case "reply":
        default:
            // your original reply prompt
            prompt.append("You are an AI email assistant.\n");
            prompt.append("Write a clear and natural REPLY to the email below.\n");
            prompt.append("Important rules:\n");
            prompt.append("1. Directly reply to the message's content.\n");
            prompt.append("2. Do NOT write a generic template.\n");
            prompt.append("3. Reference specific words or context from the user's email.\n");
            prompt.append("4. Use a ").append(tone).append(" tone.\n");
            prompt.append("5. Give both a Subject line and the full email body.\n");
            prompt.append("6. Do NOT write explanations.\n\n");

            prompt.append("Original email message:\n");
            prompt.append("\"").append(originalEmail).append("\"");
            prompt.append("\n\nWrite the reply email:");
            break;
    }

    return prompt.toString();
}



}
