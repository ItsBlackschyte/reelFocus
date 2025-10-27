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
  prompt: `You are an AI video editor tasked with identifying the most engaging moments in a video to create a short reel.

  Analyze the video provided and identify the best highlights based on visual action, emotional moments, and overall engagement potential.

  Given the video: {{media url=videoDataUri contentType=contentType}}

  Return the start and end timestamps of the identified highlights.
  Ensure that the highlights are engaging and capture the essence of the video. Provide a variety of short and longer highlights.
  The start and end times should be in seconds.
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
