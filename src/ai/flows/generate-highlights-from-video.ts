'use server';

/**
 * @fileOverview Generates video highlights from a video.
 *
 * - generateHighlightsFromVideo - A function that generates video highlights.
 * - GenerateHighlightsFromVideoInput - The input type for the generateHighlightsFromVideo function.
 * - GenerateHighlightsFromVideoOutput - The return type for the generateHighlightsFromVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateHighlightsFromVideoInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "A video, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
  contentType: z.string().optional().describe('The content type of the video.'),
});
export type GenerateHighlightsFromVideoInput = z.infer<typeof GenerateHighlightsFromVideoInputSchema>;

const GenerateHighlightsFromVideoOutputSchema = z.object({
  highlights: z
    .array(z.object({start: z.number(), end: z.number()}))
    .describe('The start and end timestamps of the highlights in seconds.'),
});
export type GenerateHighlightsFromVideoOutput = z.infer<typeof GenerateHighlightsFromVideoOutputSchema>;

export async function generateHighlightsFromVideo(
  input: GenerateHighlightsFromVideoInput
): Promise<GenerateHighlightsFromVideoOutput> {
  return generateHighlightsFromVideoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateHighlightsFromVideoPrompt',
  input: {schema: GenerateHighlightsFromVideoInputSchema},
  output: {schema: GenerateHighlightsFromVideoOutputSchema},
  prompt: `You are an expert AI video editor. Your task is to analyze the provided video and identify 4 to 5 high-quality, engaging highlights to create a promotional reel.

  **Instructions:**
  1.  **Identify Engaging Moments:** Analyze the video for the most compelling moments. Look for high action, strong emotional expressions, clear dialogue, or visually stunning shots. Avoid random or static scenes.
  2.  **Number of Highlights:** You must select between 4 and 5 distinct highlights.
  3.  **Highlight Duration:** Each highlight clip must be between 15 and 20 seconds long.
  4.  **Output Format:** Return an array of highlight objects, each with a 'start' and 'end' timestamp in seconds.

  Analyze the following video: {{media url=videoDataUri contentType=contentType}}

  Provide the 4-5 best highlights that meet these criteria.
  `,
});

const generateHighlightsFromVideoFlow = ai.defineFlow(
  {
    name: 'generateHighlightsFromVideoFlow',
    inputSchema: GenerateHighlightsFromVideoInputSchema,
    outputSchema: GenerateHighlightsFromVideoOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
