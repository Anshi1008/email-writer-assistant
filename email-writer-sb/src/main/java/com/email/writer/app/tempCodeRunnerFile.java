package com.email.writer.app;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
@Service
public class tempCodeRunnerFile {

    private final WebClient webclient;
    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

   public tempCodeRunnerFile(WebClient.Builder webClientBuilder) {
       this.webclient = webClientBuilder.build();
   }
    

    public String generateEmailReply(EmailRequest emailRequest) {
        // build the prompt
        String prompt = buildPrompt(emailRequest);

        Map<String, Object> requestBody = Map.of(
            "contents", new Object[ ]{
                Map.of(
                    "parts", new Object[]{
                        Map.of("text", prompt)
                    })  
            }

        );
        // do The request and get response

        String response=webclient.post()
            .uri(geminiApiUrl+"?key="+geminiApiKey)
            .header("Content-Type", "application/json")
            .bodyValue(requestBody)
            .retrieve()
            .bodyToMono(Map.class)
            .block()
            .toString();



        // TODO: call OpenAI / your LLM here using `prompt`
        // For now, just return the prompt so the code compiles and works.
        return extractResponseContent(response);
    }
    private String extractResponseContent(String response) {
        try{
            ObjectMapper mapper=new ObjectMapper();
            JsonNode rootNode=mapper.readTree(response);
            return rootNode.path("candidates").get(0).path("text").asText();
        }
        catch(Exception e)
        {
            return "Error processing response: " + e.getMessage();
        }
    }

    private String buildPrompt(EmailRequest emailRequest) {
        StringBuilder prompt = new StringBuilder();

        prompt.append("Generate an email with the following content:\n");

        if (emailRequest.getTone() != null && !emailRequest.getTone().isEmpty()) {
            prompt.append("Use a ")
                  .append(emailRequest.getTone())
                  .append(" tone.\n");
        }
        prompt.append("\nOriginal Content:\n")
              .append(emailRequest.getEmailContent())
              .append("\n");

        // you can add more fields from EmailRequest here later

        return prompt.toString();
    }
}

