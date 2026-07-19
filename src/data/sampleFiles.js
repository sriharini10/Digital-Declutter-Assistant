// Realistic sample data representing scanned items on a user's device
export const sampleFiles = [
  // --- Screenshots ---
  {
    id: 'f1',
    name: 'Screenshot_2026-06-15-142203.png',
    path: 'C:/Users/Sriharsha/Desktop/Screenshots/Screenshot_2026-06-15-142203.png',
    size: 2450000, // 2.45 MB
    type: 'png',
    category: 'screenshots',
    hash: 'h_sc_1',
    createdAt: '2026-06-15T14:22:03Z',
    aiReason: 'Screenshot: Matches visual system screenshot patterns (aspect ratio & UI overlays).'
  },
  {
    id: 'f2',
    name: 'Screenshot_2026-06-15-142203_copy.png', // Duplicate of f1
    path: 'C:/Users/Sriharsha/Downloads/Screenshot_2026-06-15-142203_copy.png',
    size: 2450000,
    type: 'png',
    category: 'screenshots',
    hash: 'h_sc_1',
    createdAt: '2026-06-16T10:05:00Z',
    aiReason: 'Screenshot: Duplicate scan match (identical file hash detected in Downloads).'
  },
  {
    id: 'f3',
    name: 'IMG_20260710_183421.jpg',
    path: 'C:/Users/Sriharsha/Desktop/Screenshots/IMG_20260710_183421.jpg',
    size: 1890000,
    type: 'jpg',
    category: 'screenshots',
    hash: 'h_sc_2',
    createdAt: '2026-07-10T18:34:21Z',
    aiReason: 'Screenshot: Device screen capture containing code snippets.'
  },
  {
    id: 'f4',
    name: 'IMG_20260710_183421_dup.jpg', // Duplicate of f3
    path: 'C:/Users/Sriharsha/Downloads/IMG_20260710_183421_dup.jpg',
    size: 1890000,
    type: 'jpg',
    category: 'screenshots',
    hash: 'h_sc_2',
    createdAt: '2026-07-11T09:12:00Z',
    aiReason: 'Screenshot: Identical pixel array to desktop screen capture.'
  },
  {
    id: 'f5',
    name: 'Web_Mockup_V1.png',
    path: 'C:/Users/Sriharsha/Desktop/Screenshots/Web_Mockup_V1.png',
    size: 4200000, // 4.2 MB
    type: 'png',
    category: 'screenshots',
    hash: 'h_sc_3',
    createdAt: '2026-07-02T11:45:00Z',
    aiReason: 'Screenshot: Captures UI browser viewport structure.'
  },

  // --- Memes ---
  {
    id: 'm1',
    name: 'distracted_boyfriend_final.jpg',
    path: 'C:/Users/Sriharsha/Downloads/distracted_boyfriend_final.jpg',
    size: 780000, // 780 KB
    type: 'jpg',
    category: 'memes',
    hash: 'h_me_1',
    createdAt: '2026-05-10T16:20:00Z', // Old / Stale
    aiReason: 'Meme: Visually matches viral template "Distracted Boyfriend" with superimposed text.'
  },
  {
    id: 'm2',
    name: 'doge_reaction.png',
    path: 'C:/Users/Sriharsha/Downloads/doge_reaction.png',
    size: 512000, // 512 KB
    type: 'png',
    category: 'memes',
    hash: 'h_me_2',
    createdAt: '2026-04-20T22:15:00Z', // Old / Stale
    aiReason: 'Meme: Contains Doge portrait image overlaid with standard Impact font text.'
  },
  {
    id: 'm3',
    name: 'doge_reaction_backup.png', // Duplicate of m2
    path: 'C:/Users/Sriharsha/Pictures/Memes/doge_reaction_backup.png',
    size: 512000,
    type: 'png',
    category: 'memes',
    hash: 'h_me_2',
    createdAt: '2026-04-22T08:00:00Z',
    aiReason: 'Meme: Duplicate copy of Doge reaction found in Pictures directory.'
  },
  {
    id: 'm4',
    name: 'drake_no_yes.jpg',
    path: 'C:/Users/Sriharsha/Downloads/drake_no_yes.jpg',
    size: 890000,
    type: 'jpg',
    category: 'memes',
    hash: 'h_me_3',
    createdAt: '2026-05-02T13:40:00Z', // Old / Stale
    aiReason: 'Meme: Identified matching patterns for Drake Hotline Bling template.'
  },

  // --- Documents ---
  {
    id: 'd1',
    name: 'Resume_Sriharsha_2026.pdf',
    path: 'C:/Users/Sriharsha/Documents/Resume_Sriharsha_2026.pdf',
    size: 1540000, // 1.54 MB
    type: 'pdf',
    category: 'documents',
    hash: 'h_do_1',
    createdAt: '2026-07-01T09:00:00Z',
    aiReason: 'Document: Structured CV layout containing contact info, work experience, and core skills.'
  },
  {
    id: 'd2',
    name: 'Rental_Agreement_Signed.pdf',
    path: 'C:/Users/Sriharsha/Documents/Rental_Agreement_Signed.pdf',
    size: 3200000, // 3.2 MB
    type: 'pdf',
    category: 'documents',
    hash: 'h_do_2',
    createdAt: '2026-06-28T16:30:00Z',
    aiReason: 'Document: Legal agreement containing signature fields, tenant guidelines, and lease dates.'
  },
  {
    id: 'd3',
    name: 'Apartment_Lease_Copy.pdf', // Duplicate of d2
    path: 'C:/Users/Sriharsha/Downloads/Apartment_Lease_Copy.pdf',
    size: 3200000,
    type: 'pdf',
    category: 'documents',
    hash: 'h_do_2',
    createdAt: '2026-06-29T10:11:00Z',
    aiReason: 'Document: Duplicate copy of Signed Rental Agreement stored in Downloads.'
  },

  // --- Work Files ---
  {
    id: 'w1',
    name: 'Q3_Product_Roadmap.pptx',
    path: 'C:/Users/Sriharsha/Documents/Work/Q3_Product_Roadmap.pptx',
    size: 18500000, // 18.5 MB
    type: 'pptx',
    category: 'work',
    hash: 'h_wo_1',
    createdAt: '2026-07-15T10:00:00Z',
    aiReason: 'Work File: Contains sprint roadmaps, corporate branding, product milestones, and charts.'
  },
  {
    id: 'w2',
    name: 'Q3_Product_Roadmap_V2.pptx', // Duplicate of w1 but different name/hash
    path: 'C:/Users/Sriharsha/Downloads/Q3_Product_Roadmap_V2.pptx',
    size: 18500000,
    type: 'pptx',
    category: 'work',
    hash: 'h_wo_1',
    createdAt: '2026-07-16T14:05:00Z',
    aiReason: 'Work File: Identical content hash to Q3 Roadmap template.'
  },
  {
    id: 'w3',
    name: 'Project_Budget_Estimates.xlsx',
    path: 'C:/Users/Sriharsha/Documents/Work/Project_Budget_Estimates.xlsx',
    size: 4200000, // 4.2 MB
    type: 'xlsx',
    category: 'work',
    hash: 'h_wo_2',
    createdAt: '2026-07-12T11:20:00Z',
    aiReason: 'Work File: Tabular sheets mapping expenditure, developer rates, and project overhead costs.'
  },
  {
    id: 'w4',
    name: 'API_Specification_v1.2.json',
    path: 'C:/Users/Sriharsha/Documents/Work/API_Specification_v1.2.json',
    size: 35000, // 350 KB
    type: 'json',
    category: 'work',
    hash: 'h_wo_3',
    createdAt: '2026-07-14T17:45:00Z',
    aiReason: 'Work File: JSON object schema representing server endpoint payloads and headers.'
  },

  // --- Study Materials ---
  {
    id: 's1',
    name: 'Introduction_to_Algorithms_CLRS.pdf',
    path: 'C:/Users/Sriharsha/Documents/Study/Introduction_to_Algorithms_CLRS.pdf',
    size: 145000000, // 145 MB (Large File)
    type: 'pdf',
    category: 'study',
    hash: 'h_st_1',
    createdAt: '2026-03-10T12:00:00Z',
    aiReason: 'Study Material: Standard university computer science textbook containing algorithm proofs.'
  },
  {
    id: 's2',
    name: 'Lecture_5_Machine_Learning.pdf',
    path: 'C:/Users/Sriharsha/Documents/Study/Lecture_5_Machine_Learning.pdf',
    size: 8200000, // 8.2 MB
    type: 'pdf',
    category: 'study',
    hash: 'h_st_2',
    createdAt: '2026-06-20T10:15:00Z',
    aiReason: 'Study Material: Lecture slides discussing gradient descent models, regression, and loss curves.'
  },
  {
    id: 's3',
    name: 'Lecture_5_Machine_Learning_copy.pdf', // Duplicate of s2
    path: 'C:/Users/Sriharsha/Downloads/Lecture_5_Machine_Learning_copy.pdf',
    size: 8200000,
    type: 'pdf',
    category: 'study',
    hash: 'h_st_2',
    createdAt: '2026-06-21T09:00:00Z',
    aiReason: 'Study Material: Exact duplicate copy of Machine Learning lecture slides.'
  },

  // --- Videos ---
  {
    id: 'v1',
    name: 'Vacation_Trip_Raw_4K.mp4',
    path: 'C:/Users/Sriharsha/Videos/Vacation_Trip_Raw_4K.mp4',
    size: 920000000, // 920 MB (Large File)
    type: 'mp4',
    category: 'videos',
    hash: 'h_vi_1',
    createdAt: '2026-07-05T18:30:00Z',
    aiReason: 'Video: Long duration, high-bitrate video footage containing scenic outdoor landscapes.'
  },
  {
    id: 'v2',
    name: 'Zoom_Meeting_Recording_20260714.mp4',
    path: 'C:/Users/Sriharsha/Videos/Zoom_Meeting_Recording_20260714.mp4',
    size: 340000000, // 340 MB (Large File)
    type: 'mp4',
    category: 'videos',
    hash: 'h_vi_2',
    createdAt: '2026-07-14T15:00:00Z',
    aiReason: 'Video: Interactive meeting recording containing voice waves and UI screen shares.'
  },
  {
    id: 'v3',
    name: 'TikTok_Trends_Draft.mov',
    path: 'C:/Users/Sriharsha/Videos/TikTok_Trends_Draft.mov',
    size: 125000000, // 125 MB (Large File)
    type: 'mov',
    category: 'videos',
    hash: 'h_vi_3',
    createdAt: '2026-06-18T11:20:00Z',
    aiReason: 'Video: Vertical video layout matching mobile screen capture standards.'
  },

  // --- Temporary / Downloads ---
  {
    id: 't1',
    name: 'node-v20.11.0-x64.msi',
    path: 'C:/Users/Sriharsha/Downloads/node-v20.11.0-x64.msi',
    size: 30000000, // 30 MB
    type: 'msi',
    category: 'temp',
    hash: 'h_te_1',
    createdAt: '2026-05-15T09:30:00Z', // Old / Stale (Downloads)
    aiReason: 'Temporary Download: Installer package. System setup file no longer required post-installation.'
  },
  {
    id: 't2',
    name: 'python-3.12.2-amd64.exe',
    path: 'C:/Users/Sriharsha/Downloads/python-3.12.2-amd64.exe',
    size: 26000000, // 26 MB
    type: 'exe',
    category: 'temp',
    hash: 'h_te_2',
    createdAt: '2026-04-10T14:20:00Z', // Old / Stale
    aiReason: 'Temporary Download: Executable installer program. Usually temporary and replaceable.'
  },
  {
    id: 't3',
    name: 'node-v20.11.0-x64_again.msi', // Duplicate of t1
    path: 'C:/Users/Sriharsha/Downloads/node-v20.11.0-x64_again.msi',
    size: 30000000,
    type: 'msi',
    category: 'temp',
    hash: 'h_te_1',
    createdAt: '2026-05-20T11:45:00Z',
    aiReason: 'Temporary Download: Duplicate node installer found in Downloads.'
  },
  {
    id: 't4',
    name: 'archive_temp_20260601.zip',
    path: 'C:/Users/Sriharsha/Downloads/archive_temp_20260601.zip',
    size: 180000000, // 180 MB (Large & Stale)
    type: 'zip',
    category: 'temp',
    hash: 'h_te_3',
    createdAt: '2026-06-01T10:00:00Z', // Old / Stale
    aiReason: 'Temporary Download: Compressed zip file, stale age suggests extraction already occurred.'
  },
  {
    id: 't5',
    name: 'npm-debug.log',
    path: 'C:/Users/Sriharsha/Downloads/npm-debug.log',
    size: 45000, // 45 KB
    type: 'log',
    category: 'temp',
    hash: 'h_te_4',
    createdAt: '2026-07-16T18:00:00Z',
    aiReason: 'Temporary Download: Standard error log generated during npm installation crash.'
  }
];
