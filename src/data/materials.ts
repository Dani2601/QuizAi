export type Question = {
  topic: string;
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
};
export type Material = { title: string; type: string; questions: Question[] };
export const materials: Material[] = [
  {
    title: "Biology — Cell Structure",
    type: "PDF Document",
    questions: [
      {
        topic: "Cell Structure",
        prompt: "Which structure contains most of the DNA in an animal cell?",
        options: ["Nucleus", "Ribosome", "Cell membrane", "Golgi apparatus"],
        correct: 0,
        explanation: "The nucleus holds most of the cell’s DNA in chromosomes.",
      },
      {
        topic: "Cell Division",
        prompt:
          "Which process separates duplicated chromosomes into two identical nuclei?",
        options: ["Osmosis", "Diffusion", "Mitosis", "Respiration"],
        correct: 2,
        explanation:
          "During mitosis, the duplicated chromosomes separate into two sets, one for each new nucleus.",
      },
      {
        topic: "Cell Functions",
        prompt:
          "Which organelle is responsible for producing most of the ATP in an animal cell?",
        options: ["Nucleus", "Mitochondrion", "Ribosome", "Golgi apparatus"],
        correct: 1,
        explanation:
          "Mitochondria produce ATP through cellular respiration, supplying energy for cell activities.",
      },
      {
        topic: "Cell Functions",
        prompt: "Where are proteins assembled from amino acids?",
        options: ["Lysosomes", "Vacuoles", "Ribosomes", "Centrioles"],
        correct: 2,
        explanation:
          "Ribosomes read messenger RNA and link amino acids into chains.",
      },
      {
        topic: "Cell Structure",
        prompt: "What controls which substances enter and leave a cell?",
        options: ["Cell membrane", "Cytoplasm", "Nucleus", "Ribosome"],
        correct: 0,
        explanation:
          "The selectively permeable cell membrane regulates movement into and out of the cell.",
      },
    ],
  },
  {
    title: "Philippine History",
    type: "Study notes",
    questions: [
      {
        topic: "Independence",
        prompt: "When was Philippine independence declared in Kawit?",
        options: [
          "June 12, 1898",
          "July 4, 1946",
          "August 21, 1983",
          "February 25, 1986",
        ],
        correct: 0,
        explanation:
          "The declaration took place in Kawit, Cavite on June 12, 1898.",
      },
      {
        topic: "Literature",
        prompt: "Who wrote Noli Me Tangere?",
        options: [
          "Andrés Bonifacio",
          "José Rizal",
          "Apolinario Mabini",
          "Emilio Aguinaldo",
        ],
        correct: 1,
        explanation: "José Rizal published Noli Me Tangere in 1887.",
      },
      {
        topic: "Independence",
        prompt: "In which province is Kawit located?",
        options: ["Laguna", "Bataan", "Bulacan", "Cavite"],
        correct: 3,
        explanation: "Kawit is in Cavite, south of Manila.",
      },
    ],
  },
];
