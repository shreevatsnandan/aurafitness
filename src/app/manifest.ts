import { MetadataRoute } from 'next'
 
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AuraFitness AI',
    short_name: 'AuraFitness',
    description: 'Natural language fitness tracking app',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#09090b',
    theme_color: '#09090b',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
      // You can add your 192x192 and 512x512 PNG icons here later
    ],
  }
}
