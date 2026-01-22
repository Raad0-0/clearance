const { Router } = require("express");
const router = Router();

// Public route - no auth needed (just listing services)
router.get("/list", (req, res) => {
  const services = [
    {
      id: 'transcript',
      name: 'Academic Transcript',
      fee: 500,
      turnaround: 3,
      description: 'Official academic transcript with grades and GPA'
    },
    {
      id: 'provisional-cert',
      name: 'Provisional Certificate',
      fee: 2000,
      turnaround: 3,
      description: 'Certificate before final degree conferment'
    },
    {
      id: 'original-cert',
      name: 'Original Certificate',
      fee: 5000,
      turnaround: 3,
      description: 'Official degree certificate'
    },
    {
      id: 'duplicate-transcript',
      name: 'Duplicate Transcript',
      fee: 300,
      turnaround: 3,
      description: 'Additional copy of academic transcript'
    },
    {
      id: 'duplicate-cert',
      name: 'Duplicate Certificate',
      fee: 3000,
      turnaround: 3,
      description: 'Replacement degree certificate'
    },
    {
      id: 'partial-transcript',
      name: 'Partial/Incomplete Transcript',
      fee: 1000,
      turnaround: 3,
      description: 'Transcript for incomplete courses'
    },
    {
      id: 'attestation',
      name: 'Attestation',
      fee: 500,
      turnaround: 1,
      description: 'Official document attestation'
    },
    {
      id: 'verification',
      name: 'Verification',
      fee: 500,
      turnaround: 1,
      description: 'Verification of academic records'
    }
  ];
  
  res.json({ success: true, data: services });
});

module.exports = router;
