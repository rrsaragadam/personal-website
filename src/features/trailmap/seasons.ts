import * as THREE from 'three'
import type { Season } from '@/features/sky/sun'

// How the valley dresses for each season. Heights are in map units (about
// 105 m each); the snow line drops to the valley floor in winter.
export interface Dress {
  meadow: string
  forest: string
  rock: string
  snowLine: number
  trees: string[]
  larch: string
}

export const DRESS: Record<Season, Dress> = {
  spring: {
    meadow: '#8ea35a',
    forest: '#55703f',
    rock: '#8d877c',
    snowLine: 9.5,
    trees: ['#3e5a34', '#4a6a3c', '#35502f'],
    larch: '#86a65a',
  },
  summer: {
    meadow: '#8c9a55',
    forest: '#4d6338',
    rock: '#948b7d',
    snowLine: 15,
    trees: ['#34502f', '#3f5c35', '#2d4529'],
    larch: '#5f7f45',
  },
  autumn: {
    meadow: '#b29a5c',
    forest: '#6f6a3c',
    rock: '#968b7c',
    snowLine: 12.5,
    trees: ['#36502f', '#41573a', '#2e4529'],
    larch: '#d69a36',
  },
  winter: {
    meadow: '#e9edf0',
    forest: '#a9b4b3',
    rock: '#7f7c7a',
    snowLine: 1.4,
    trees: ['#3c5240', '#455c47', '#34493a'],
    larch: '#8b7a62',
  },
}

export const color = (c: string) => new THREE.Color(c)
