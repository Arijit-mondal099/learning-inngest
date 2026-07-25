import {
  sendWelcomeEmailSignIn,
  sendWelcomeEmailSignUp,
} from "./send-welcome-email";
import { generateAIAnswer } from "./send-generate-ai-answer";
import { sendAsnwerNotification } from "./send-answer-notification";
import { sendAcceptEmailNotification } from "./send-answer-accept-notification";

export const functions = [
  sendWelcomeEmailSignIn,
  sendWelcomeEmailSignUp,
  generateAIAnswer,
  sendAsnwerNotification,
  sendAcceptEmailNotification,
];
