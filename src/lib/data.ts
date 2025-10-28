import type { Defect } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const findImage = (id: string) => PlaceHolderImages.find((img) => img.id === id)!;

export const initialDefects: Defect[] = [
  {
    id: 'DEF-001',
    title: 'Major structural crack in wall',
    description:
      'A significant vertical crack has appeared in the main living room wall, extending from the ceiling down to the floor. It appears to be widening over time. This requires immediate structural assessment to ensure the building\'s integrity. Dust and debris are accumulating at the base of the crack.',
    location: 'Living Room, North Wall',
    severity: 'Critical',
    assignee: 'Structural Engineering Team',
    image: findImage('cracked-wall').imageUrl,
    imageHint: findImage('cracked-wall').imageHint,
    status: 'Open',
    createdAt: new Date('2024-07-20T09:00:00Z'),
    categories: ['Structural', 'Safety Hazard'],
  },
  {
    id: 'DEF-002',
    title: 'Leaking pipe under kitchen sink',
    description:
      'A constant drip is coming from the U-bend of the pipe under the kitchen sink. The cabinet floor is warped and showing signs of water damage. A bucket has been placed to catch the water, but it needs frequent emptying. The leak appears to be from a corroded joint.',
    location: 'Kitchen, Under Sink',
    severity: 'High',
    assignee: 'Plumbing Services',
    image: findImage('leaking-pipe').imageUrl,
    imageHint: findImage('leaking-pipe').imageHint,
    status: 'In Progress',
    createdAt: new Date('2024-07-19T14:30:00Z'),
    categories: ['Plumbing', 'Water Damage'],
  },
  {
    id: 'DEF-003',
    title: 'Exposed electrical wiring',
    description:
      'The cover for the main junction box in the basement has fallen off, leaving live wires exposed. This poses a serious electrocution risk. The area has been cordoned off, but this is a high-priority safety issue that needs to be resolved by a qualified electrician immediately.',
    location: 'Basement, Junction Box B-02',
    severity: 'Critical',
    assignee: 'Electrical Team',
    image: findImage('faulty-wiring').imageUrl,
    imageHint: findImage('faulty-wiring').imageHint,
    status: 'Open',
    createdAt: new Date('2024-07-21T11:00:00Z'),
    categories: ['Electrical', 'Safety Hazard', 'Urgent'],
  },
  {
    id: 'DEF-004',
    title: 'Broken floor tile',
    description:
      'A single floor tile in the main entryway is cracked into several pieces, creating a trip hazard. The edges are sharp. The area is high-traffic, so it needs to be replaced soon to prevent injury. The surrounding tiles appear to be intact.',
    location: 'Main Entryway',
    severity: 'Medium',
    assignee: 'Maintenance Dept.',
    image: findImage('broken-tile').imageUrl,
    imageHint: findImage('broken-tile').imageHint,
    status: 'Closed',
    createdAt: new Date('2024-07-15T16:20:00Z'),
    categories: ['Flooring', 'Trip Hazard'],
  },
];
