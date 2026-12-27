export type Level = "Easy" | "Medium" | "Hard";
export type Question = {
  level: Level;
  blank: string;
  aliases?: string[];
  topic: string;
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
};
export type Material = {
  title: string;
  type: string;
  overview: string;
  summaries: Record<string, string>;
  questions: Question[];
};
export function materialTopics(material: Material) {
  return Array.from(
    new Set(material.questions.map((question) => question.topic)),
  );
}

export const materials: Material[] = [
  {
    title: "Biology — Cell Structure",
    overview:
      "A cell needs to control what enters, produce energy and pass on its DNA. Each job depends on structures working together.",
    summaries: {
      "Cell Structure":
        "The membrane controls what enters and leaves. Inside, the nucleus stores DNA, the Golgi apparatus sorts proteins and lysosomes break down waste. Plant cells also rely on a rigid wall and a water-filled central vacuole for support.",
      "Cell Division":
        "During mitosis, chromosomes line up in metaphase and sister chromatids separate in anaphase. The spindle checkpoint helps prevent uneven separation. Cytokinesis divides the cytoplasm to form two daughter cells.",
      "Cell Functions":
        "Mitochondria supply ATP and ribosomes build proteins. Cells use ATP to move substances against a gradient. Water moves by osmosis, and channels can help molecules move down a gradient without ATP.",
    },
    type: "PDF Document",
    questions: [
      {
        level: "Easy",
        blank: "The ___ houses most of an animal cell’s DNA.",
        topic: "Cell Structure",
        prompt: "Which structure contains most of the DNA in an animal cell?",
        options: ["Nucleus", "Ribosome", "Cell membrane", "Golgi apparatus"],
        correct: 0,
        explanation: "The nucleus holds most of the cell’s DNA in chromosomes.",
      },
      {
        level: "Medium",
        blank:
          "The division of a nucleus into two genetically identical nuclei is called ___.",
        topic: "Cell Division",
        prompt:
          "Which process separates duplicated chromosomes into two identical nuclei?",
        options: ["Osmosis", "Diffusion", "Mitosis", "Respiration"],
        correct: 2,
        explanation:
          "During mitosis, the duplicated chromosomes separate into two sets, one for each new nucleus.",
      },
      {
        level: "Easy",
        aliases: ["mitochondria"],
        blank:
          "The organelle responsible for most ATP production in an animal cell is the ___.",
        topic: "Cell Functions",
        prompt:
          "Which organelle is responsible for producing most of the ATP in an animal cell?",
        options: ["Nucleus", "Mitochondrion", "Ribosome", "Golgi apparatus"],
        correct: 1,
        explanation:
          "Mitochondria produce ATP through cellular respiration, supplying energy for cell activities.",
      },
      {
        level: "Medium",
        blank: "Amino acids are assembled into proteins by ___.",
        topic: "Cell Functions",
        aliases: ["ribosome"],
        prompt: "Where are proteins assembled from amino acids?",
        options: ["Lysosomes", "Vacuoles", "Ribosomes", "Centrioles"],
        correct: 2,
        explanation:
          "Ribosomes read messenger RNA and link amino acids into chains.",
      },
      {
        level: "Easy",
        blank: "The ___ regulates what enters and leaves the cell.",
        topic: "Cell Structure",
        aliases: ["plasma membrane"],
        prompt: "What controls which substances enter and leave a cell?",
        options: ["Cell membrane", "Cytoplasm", "Nucleus", "Ribosome"],
        correct: 0,
        explanation:
          "The selectively permeable cell membrane regulates movement into and out of the cell.",
      },
      {
        topic: "Cell Structure",
        level: "Easy",
        prompt: "Which rigid layer supports a plant cell?",
        blank: "A plant cell gets rigid support from its ___.",
        options: ["Nucleolus", "Cell wall", "Cytosol", "Ribosome"],
        correct: 1,
        explanation: "Cellulose fibers strengthen the plant cell wall.",
      },
      {
        topic: "Cell Division",
        level: "Easy",
        prompt:
          "What is one of the two cells produced by mitosis and cytokinesis called?",
        blank: "Each resulting cell is a ___.",
        options: ["Daughter cell", "Spindle", "Chromatid", "Centromere"],
        correct: 0,
        explanation:
          "Cytokinesis separates the parent cell into daughter cells.",
      },
      {
        topic: "Cell Functions",
        level: "Easy",
        prompt: "What process lets plants use light to make sugars?",
        blank: "Plants use light to synthesize sugars by ___.",
        options: ["Fermentation", "Mitosis", "Osmosis", "Photosynthesis"],
        correct: 3,
        explanation: "Chloroplasts capture light energy for photosynthesis.",
      },
      {
        topic: "Cell Structure",
        level: "Medium",
        prompt:
          "Which organelle stores water to maintain pressure in a plant cell?",
        blank: "Water pressure in plant cells depends on the large ___.",
        options: [
          "Nucleus",
          "Centrosome",
          "Central vacuole",
          "Golgi apparatus",
        ],
        correct: 2,
        explanation:
          "Water entering the central vacuole increases turgor pressure.",
        aliases: ["vacuole"],
      },
      {
        topic: "Cell Division",
        level: "Medium",
        prompt: "Which phase of mitosis aligns chromosomes at the equator?",
        blank: "Chromosomes line up at the cell equator in ___.",
        options: ["Prophase", "Metaphase", "Anaphase", "Telophase"],
        correct: 1,
        explanation:
          "Spindle fibers position the chromosomes on the metaphase plate.",
      },
      {
        topic: "Cell Functions",
        level: "Medium",
        prompt:
          "What process moves water across a selectively permeable membrane toward higher solute concentration?",
        blank:
          "Water moves across a membrane down its water potential gradient by ___.",
        options: ["Osmosis", "Exocytosis", "Transcription", "Translation"],
        correct: 0,
        explanation:
          "Osmosis is the passive movement of water across a selectively permeable membrane.",
      },
      {
        topic: "Cell Division",
        level: "Medium",
        prompt: "When do sister chromatids separate in mitosis?",
        blank: "Sister chromatids move toward opposite poles in ___.",
        options: ["Prophase", "Metaphase", "Telophase", "Anaphase"],
        correct: 3,
        explanation:
          "Separation begins when the links between sister chromatids are released.",
      },
      {
        topic: "Cell Structure",
        level: "Medium",
        prompt:
          "Which organelle sorts proteins for delivery after they leave the ER?",
        blank: "Proteins from the ER are sorted in the ___.",
        options: ["Nucleus", "Centrosome", "Golgi apparatus", "Mitochondrion"],
        correct: 2,
        explanation:
          "The Golgi modifies and packages proteins into transport vesicles.",
        aliases: ["golgi body", "golgi complex"],
      },
      {
        topic: "Cell Functions",
        level: "Medium",
        prompt: "What process copies a DNA sequence into RNA?",
        blank: "RNA is synthesized from a DNA template by ___.",
        options: ["Translation", "Transcription", "Osmosis", "Cytokinesis"],
        correct: 1,
        explanation: "RNA polymerase reads DNA to build RNA.",
      },
      {
        topic: "Cell Division",
        level: "Medium",
        prompt: "What divides the cytoplasm after nuclear division?",
        blank: "The division of the cytoplasm is called ___.",
        options: ["Cytokinesis", "Interphase", "Replication", "Synapsis"],
        correct: 0,
        explanation: "Cytokinesis physically separates the two daughter cells.",
      },
      {
        topic: "Cell Functions",
        level: "Medium",
        prompt:
          "Which process uses energy to move ions against their concentration gradient?",
        blank: "Pumping ions against a gradient requires ___.",
        options: [
          "Simple diffusion",
          "Osmosis",
          "Facilitated diffusion",
          "Active transport",
        ],
        correct: 3,
        explanation:
          "Energy is needed to move solutes uphill against a gradient.",
      },
      {
        topic: "Cell Structure",
        level: "Hard",
        prompt:
          "A cell accumulates undigested material because an acidic compartment fails. Which organelle is affected?",
        blank: "Loss of acid-dependent digestion points to a damaged ___.",
        options: ["Ribosome", "Centrosome", "Lysosome", "Nucleolus"],
        correct: 2,
        explanation: "Lysosomal enzymes break down material at low pH.",
      },
      {
        topic: "Cell Division",
        level: "Hard",
        prompt:
          "What error sends both sister chromatids to one pole during anaphase?",
        blank: "Failure of sister chromatids to segregate is called ___.",
        options: ["Crossing over", "Nondisjunction", "Synapsis", "Cytokinesis"],
        correct: 1,
        explanation:
          "Nondisjunction can leave daughter cells with unequal chromosome counts.",
      },
      {
        topic: "Cell Functions",
        level: "Hard",
        prompt:
          "A membrane channel moves glucose down its gradient without ATP. What process is this?",
        blank: "Passive movement through a carrier protein is ___.",
        options: [
          "Facilitated diffusion",
          "Simple diffusion",
          "Active transport",
          "Exocytosis",
        ],
        correct: 0,
        explanation:
          "Facilitated diffusion uses transport proteins without requiring energy input.",
      },
      {
        topic: "Cell Division",
        level: "Hard",
        prompt:
          "Which checkpoint delays anaphase when a kinetochore is unattached?",
        blank: "An unattached kinetochore activates the ___.",
        options: [
          "G1 checkpoint",
          "DNA damage response",
          "Restriction point",
          "Spindle assembly checkpoint",
        ],
        correct: 3,
        explanation:
          "The spindle checkpoint prevents premature chromatid separation.",
        aliases: ["spindle checkpoint"],
      },
    ],
  },
  {
    title: "Philippine History",
    overview:
      "Follow the path from the declaration at Kawit to the First Philippine Republic, then trace the story of Crisóstomo Ibarra through José Rizal’s two novels.",
    summaries: {
      Independence:
        "Philippine independence was proclaimed in Kawit, Cavite, on June 12, 1898. Spain ceded the Philippines to the United States that December. The First Philippine Republic was inaugurated in Malolos in 1899. The United States recognized independence in 1946.",
      Literature:
        "José Rizal’s Noli Me Tangere follows Crisóstomo Ibarra, who hopes to improve his town through education. In the sequel, El Filibusterismo, he returns as the jeweler Simoun. Isagani foils his plot by throwing the lamp into the river.",
    },
    type: "Study notes",
    questions: [
      {
        level: "Easy",
        blank: "Philippine independence was proclaimed in Kawit on ___.",
        topic: "Independence",
        prompt: "When was Philippine independence declared in Kawit?",
        aliases: ["12 June 1898", "June 12 1898"],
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
        level: "Easy",
        blank: "Noli Me Tangere was written by ___.",
        topic: "Literature",
        prompt: "Who wrote Noli Me Tangere?",
        aliases: ["Rizal"],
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
        level: "Easy",
        blank: "Kawit is in the province of ___.",
        topic: "Independence",
        prompt: "In which province is Kawit located?",
        options: ["Laguna", "Bataan", "Bulacan", "Cavite"],
        correct: 3,
        explanation: "Kawit is in Cavite, south of Manila.",
      },
      {
        topic: "Independence",
        level: "Easy",
        prompt: "Whose family home hosted the 1898 declaration?",
        blank: "Independence was declared at the family home of ___.",
        options: [
          "José Rizal",
          "Andrés Bonifacio",
          "Emilio Aguinaldo",
          "Apolinario Mabini",
        ],
        correct: 2,
        explanation: "The Aguinaldo home in Kawit hosted the proclamation.",
      },
      {
        topic: "Literature",
        level: "Easy",
        prompt: "What novel followed Noli Me Tangere?",
        blank: "The sequel to Noli Me Tangere is ___.",
        options: [
          "Florante at Laura",
          "El Filibusterismo",
          "Ibong Adarna",
          "Banaag at Sikat",
        ],
        correct: 1,
        explanation: "Rizal continued Ibarra’s story in El Filibusterismo.",
        aliases: ["El Fili"],
      },
      {
        topic: "Literature",
        level: "Easy",
        prompt: "What language did Rizal originally use for Noli Me Tangere?",
        blank: "Rizal wrote his two major novels in ___.",
        options: ["Spanish", "English", "French", "German"],
        correct: 0,
        explanation:
          "Rizal wrote in Spanish to reach readers in the Philippines and Spain.",
      },
      {
        topic: "Independence",
        level: "Medium",
        prompt:
          "Who composed the music played at the 1898 proclamation that became the national anthem?",
        blank: "The national anthem’s music was composed by ___.",
        options: [
          "José Palma",
          "Juan Luna",
          "Marcelo del Pilar",
          "Julián Felipe",
        ],
        correct: 3,
        explanation: "Felipe composed the march that became the anthem.",
      },
      {
        topic: "Literature",
        level: "Medium",
        prompt:
          "Which character returns from Europe in Noli Me Tangere and plans a school?",
        blank: "The school project in Noli Me Tangere is led by ___.",
        options: ["Padre Dámaso", "Basilio", "Crisóstomo Ibarra", "Elías"],
        correct: 2,
        explanation: "Ibarra hopes to improve his town through education.",
        aliases: ["Ibarra", "Juan Crisóstomo Ibarra"],
      },
      {
        topic: "Independence",
        level: "Medium",
        prompt:
          "Which city hosted the First Philippine Republic’s inauguration?",
        blank: "The First Philippine Republic was inaugurated in ___.",
        options: ["Kawit", "Malolos", "Manila", "Cebu"],
        correct: 1,
        explanation:
          "The inauguration took place at Barasoain Church in Malolos.",
      },
      {
        topic: "Literature",
        level: "Medium",
        prompt: "In which city was Noli Me Tangere first published?",
        blank: "In 1887 Noli Me Tangere first appeared in ___.",
        options: ["Berlin", "Ghent", "Paris", "London"],
        correct: 0,
        explanation:
          "The novel was printed in Berlin with financial help from Máximo Viola.",
      },
      {
        topic: "Independence",
        level: "Medium",
        prompt: "What year was the First Philippine Republic inaugurated?",
        blank: "The Malolos Republic was inaugurated in ___.",
        options: ["1898", "1896", "1901", "1899"],
        correct: 3,
        explanation: "The January inauguration followed the 1898 declaration.",
      },
      {
        topic: "Literature",
        level: "Medium",
        prompt: "Which city saw the first publication of El Filibusterismo?",
        blank: "El Filibusterismo was first published in ___.",
        options: ["Berlin", "Madrid", "Ghent", "Vienna"],
        correct: 2,
        explanation: "The sequel was printed in Ghent, Belgium, in 1891.",
      },
      {
        topic: "Independence",
        level: "Medium",
        prompt:
          "Which country recognized Philippine independence on July 4, 1946?",
        blank: "In 1946 Philippine independence was recognized by the ___.",
        options: [
          "Netherlands",
          "United States",
          "United Kingdom",
          "Soviet Union",
        ],
        correct: 1,
        explanation: "US recognition in 1946 followed the Commonwealth period.",
        aliases: ["USA", "US", "United States of America"],
      },
      {
        topic: "Literature",
        level: "Medium",
        prompt: "What name does Ibarra use when he returns as a jeweler?",
        blank: "Ibarra returns disguised as the jeweler ___.",
        options: ["Simoun", "Basilio", "Isagani", "Tales"],
        correct: 0,
        explanation: "Simoun conceals Ibarra’s identity in El Filibusterismo.",
      },
      {
        topic: "Independence",
        level: "Medium",
        prompt: "Who led the group that sewed the flag displayed at Kawit?",
        blank: "The flag makers in Hong Kong were led by ___.",
        options: [
          "Gabriela Silang",
          "Melchora Aquino",
          "Gregoria de Jesús",
          "Marcela Agoncillo",
        ],
        correct: 3,
        explanation:
          "Agoncillo worked with her daughter Lorenza and Delfina Herbosa de Natividad.",
      },
      {
        topic: "Literature",
        level: "Medium",
        prompt: "What is the name of Sisa’s younger son in Noli Me Tangere?",
        blank: "Sisa’s younger son is ___.",
        options: ["Basilio", "Elías", "Crispín", "Isagani"],
        correct: 2,
        explanation:
          "Crispín and his older brother Basilio serve as sacristans.",
      },
      {
        topic: "Independence",
        level: "Hard",
        prompt:
          "Which treaty transferred the Philippines from Spain to the US after the Kawit declaration?",
        blank: "Spain ceded the Philippines to the US under the 1898 ___.",
        options: [
          "Treaty of Manila",
          "Treaty of Paris",
          "Pact of Biak-na-Bato",
          "Treaty of Tordesillas",
        ],
        correct: 1,
        explanation:
          "Spain and the US signed the Treaty of Paris in December 1898.",
      },
      {
        topic: "Literature",
        level: "Hard",
        prompt:
          "Which collective name identifies the three priests honored in the dedication of El Filibusterismo?",
        blank: "Rizal dedicated his second novel to ___.",
        options: [
          "Gomburza",
          "Katipunan",
          "La Liga Filipina",
          "La Solidaridad",
        ],
        correct: 0,
        explanation:
          "The name combines Gómez, Burgos and Zamora, executed in 1872.",
      },
      {
        topic: "Independence",
        level: "Hard",
        prompt:
          "Which constitution established the framework for the First Philippine Republic?",
        blank: "The First Republic operated under the ___.",
        options: [
          "1935 Constitution",
          "Biak-na-Bato Constitution",
          "1987 Constitution",
          "Malolos Constitution",
        ],
        correct: 3,
        explanation:
          "The Malolos Constitution was promulgated in January 1899.",
      },
      {
        topic: "Literature",
        level: "Hard",
        prompt:
          "Which character foils Simoun’s plot by throwing the lamp into the river?",
        blank: "The lamp is thrown into the river by ___.",
        options: ["Basilio", "Padre Florentino", "Isagani", "Don Custodio"],
        correct: 2,
        explanation:
          "Isagani removes the explosive lamp to save the wedding guests.",
      },
    ],
  },
];
