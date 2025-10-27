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
      'A video, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected the typo here
    ),
  contentType: z.string().optional().describe('The content type of the video.'),
});
export type GenerateHighlightsFromVideoInput = z.infer<typeof GenerateHighlightsFromVideoInputSchema>;

const GenerateHighlightsFromVideoOutputSchema = z.object({
  highlights: z
    .array(z.object({start: z.number(), end: z.number()}))
    .describe('The start and end timestamps of the highlights.'),
});
export type GenerateHighlightsFromVideoOutput = z.infer<typeof GenerateHighlightsFromVideoOutputSchema>;

export async function generateHighlightsFromVideo(
  input: GenerateHighlightsFromVideoInput
): Promise<GenerateHighlightsFromVideoOutput> {
  return generateHighlightsFromVideoFlow(input);
}

const sceneDetectionTool = ai.defineTool({
  name: 'sceneDetection',
  description: 'Detects scene changes in a video and returns the timestamps of the scene changes.',
  inputSchema: z.object({
    videoDataUri: z
      .string()
      .describe(
        'A video, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
      ),
  }),
  outputSchema: z.array(z.number()).describe('An array of timestamps indicating scene changes in seconds.'),
  async resolve(input) {
    // Placeholder implementation for scene detection.
    // In a real application, this would call a video analysis service.
    // or use a library to perform scene detection on the video.
    // For now, return some dummy data.
    console.log('Running scene detection on video.');
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing time
    return [10, 25, 42, 60, 75]; // Dummy scene change timestamps
  },
});

const prompt = ai.definePrompt({
  name: 'generateHighlightsFromVideoPrompt',
  input: {schema: GenerateHighlightsFromVideoInputSchema},
  output: {schema: GenerateHighlightsFromVideoOutputSchema},
  tools: [sceneDetectionTool],
  prompt: `You are an AI video editor tasked with identifying the most engaging moments in a video to create a short reel.

  Analyze the video provided by the user, taking into account scene changes, sound, and movement to determine the best highlights.
  Use the sceneDetection tool to identify scene changes in the video.  Then identify highlights based on those scene changes, as well as activity levels and sound.

  Given the video: {{media url=videoDataUri contentType=contentType}}

  Return the start and end timestamps of the identified highlights.
  Ensure that the highlights are engaging and capture the essence of the video.  Give a variety of short and longer highlights.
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
