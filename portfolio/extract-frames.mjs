import ffmpeg from 'fluent-ffmpeg'
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
ffmpeg.setFfmpegPath(ffmpegInstaller.path)

ffmpeg(path.join(__dirname, 'public', 'hero.mp4'))
  .outputOptions([
    '-vf', 'fps=24,scale=1920:-1',
    '-q:v', '3'
  ])
  .output(path.join(__dirname, 'public', 'frames', 'frame%04d.jpg'))
  .on('start', () => console.log('Extrayendo frames...'))
  .on('progress', (p) => process.stdout.write(`\r${Math.round(p.percent || 0)}%`))
  .on('end', () => console.log('\n✓ Frames extraídos correctamente'))
  .on('error', (err) => console.error('Error:', err.message))
  .run()
