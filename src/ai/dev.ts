import { config } from 'dotenv';
config();

import '@/ai/flows/use-llm-for-scene-detection.ts';
import '@/ai/flows/generate-highlights-from-video.ts';