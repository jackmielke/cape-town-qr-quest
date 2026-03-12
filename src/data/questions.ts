export interface Question {
  question: string;
  options: string[];
  correctAnswer: number; // index
  funFact?: string;
}

export const questions: Question[] = [
  {
    question: "What is the name of the iconic flat-topped mountain overlooking Cape Town?",
    options: ["Lion's Head", "Table Mountain", "Devil's Peak", "Signal Hill"],
    correctAnswer: 1,
    funFact: "Table Mountain is estimated to be around 600 million years old!"
  },
  {
    question: "Which ocean borders Cape Town?",
    options: ["Indian Ocean", "Pacific Ocean", "Atlantic Ocean", "Both Atlantic and Indian"],
    correctAnswer: 2,
    funFact: "The Atlantic side has the colder water — brace yourself at Camps Bay!"
  },
  {
    question: "What is the name of the famous prison island off Cape Town's coast?",
    options: ["Seal Island", "Robben Island", "Dassen Island", "Bird Island"],
    correctAnswer: 1,
    funFact: "Nelson Mandela spent 18 of his 27 years in prison on Robben Island."
  },
  {
    question: "What is the Cape Town nickname for a strong south-easterly wind?",
    options: ["The Doctor", "The Howler", "The Cape Breeze", "The Southeaster"],
    correctAnswer: 0,
    funFact: "It's called 'The Cape Doctor' because it blows away pollution and smog!"
  },
  {
    question: "Which famous botanical garden is located in Cape Town?",
    options: ["Kew Gardens", "Kirstenbosch", "Babylonstoren", "Stellenbosch Botanical"],
    correctAnswer: 1,
    funFact: "Kirstenbosch was the first botanical garden in the world to be set within a natural World Heritage Site."
  },
  {
    question: "What year was the first Dutch settlement established at the Cape?",
    options: ["1488", "1652", "1795", "1910"],
    correctAnswer: 1,
    funFact: "Jan van Riebeeck arrived on 6 April 1652 to set up a refreshment station."
  },
  {
    question: "What is the famous peninsula drive that takes you past Chapman's Peak?",
    options: ["Garden Route", "Cape Peninsula Drive", "Chapman's Peak Drive", "Clarence Drive"],
    correctAnswer: 2,
    funFact: "Chapman's Peak Drive has 114 curves along its 9km stretch!"
  },
  {
    question: "Which Cape Town beach is famous for its colony of African penguins?",
    options: ["Clifton Beach", "Boulders Beach", "Muizenberg Beach", "Llandudno Beach"],
    correctAnswer: 1,
    funFact: "The penguin colony at Boulders Beach started with just two breeding pairs in 1982."
  },
  {
    question: "What is the colourful neighbourhood in Cape Town known for its bright houses?",
    options: ["Woodstock", "Bo-Kaap", "Observatory", "Gardens"],
    correctAnswer: 1,
    funFact: "Bo-Kaap's colourful homes were painted to celebrate freedom after the abolition of slavery."
  },
  {
    question: "Which famous winelands town is closest to Cape Town?",
    options: ["Franschhoek", "Paarl", "Stellenbosch", "Robertson"],
    correctAnswer: 2,
    funFact: "Stellenbosch is only about 50km from Cape Town and has over 200 wine farms!"
  },
  {
    question: "What is the name of the popular waterfront shopping area in Cape Town?",
    options: ["Canal Walk", "V&A Waterfront", "Cavendish Square", "Century City"],
    correctAnswer: 1,
    funFact: "The V&A Waterfront attracts over 24 million visitors per year."
  },
  {
    question: "What traditional Cape Malay dish is a sweet and savoury mince bake?",
    options: ["Boerewors", "Bobotie", "Biltong", "Potjie"],
    correctAnswer: 1,
    funFact: "Bobotie has been a part of Cape cuisine since the 17th century!"
  },
  {
    question: "Which Cape Town suburb is known as the 'surfer's corner'?",
    options: ["Camps Bay", "Muizenberg", "Hout Bay", "Sea Point"],
    correctAnswer: 1,
    funFact: "Muizenberg's colourful beach huts are one of Cape Town's most Instagrammed spots."
  },
  {
    question: "What is the name of the cable car that goes up Table Mountain?",
    options: ["Mountain Express", "Table Mountain Aerial Cableway", "Cape Cable Car", "Mountain Glider"],
    correctAnswer: 1,
    funFact: "The cable car rotates 360° during its ascent, giving passengers a full panoramic view!"
  },
  {
    question: "Which district was infamously declared a 'whites only' area in 1966?",
    options: ["Bo-Kaap", "District Six", "Langa", "Khayelitsha"],
    correctAnswer: 1,
    funFact: "Over 60,000 residents were forcibly removed from District Six during apartheid."
  },
  {
    question: "What is the southwesternmost point of Africa near Cape Town?",
    options: ["Cape Agulhas", "Cape Point", "Cape of Good Hope", "Cape Hangklip"],
    correctAnswer: 2,
    funFact: "Despite popular belief, Cape Point is NOT the southernmost tip of Africa — that's Cape Agulhas!"
  },
  {
    question: "What popular local snack is dried, cured meat?",
    options: ["Droëwors", "Biltong", "Boerewors", "Sosatie"],
    correctAnswer: 1,
    funFact: "Biltong was invented by Dutch settlers who needed to preserve meat during long treks."
  },
  {
    question: "Which Cape Town stadium hosted the 2010 FIFA World Cup semi-final?",
    options: ["Newlands Stadium", "Cape Town Stadium", "Athlone Stadium", "Bellville Velodrome"],
    correctAnswer: 1,
    funFact: "Cape Town Stadium in Green Point was built specifically for the 2010 World Cup."
  },
  {
    question: "What is 'gatsby' in Cape Town food culture?",
    options: ["A fancy cocktail", "A massive stuffed sandwich", "A seafood platter", "A type of curry"],
    correctAnswer: 1,
    funFact: "A single Gatsby can be over 30cm long and is meant to be shared!"
  },
  {
    question: "Which mountain forms the 'head' in Cape Town's famous skyline?",
    options: ["Devil's Peak", "Lion's Head", "Signal Hill", "Constantiaberg"],
    correctAnswer: 1,
    funFact: "Full moon hikes up Lion's Head are a beloved Cape Town tradition."
  },
  {
    question: "What is the name of Cape Town's oldest surviving building?",
    options: ["The Castle of Good Hope", "Groot Constantia", "Old Town House", "Bertram House"],
    correctAnswer: 0,
    funFact: "The Castle of Good Hope was built between 1666 and 1679 by the Dutch East India Company."
  },
  {
    question: "Which whale species is commonly spotted in False Bay?",
    options: ["Blue Whale", "Humpback Whale", "Southern Right Whale", "Sperm Whale"],
    correctAnswer: 2,
    funFact: "Hermanus, near Cape Town, is considered one of the best land-based whale watching spots in the world."
  },
  {
    question: "What is the local term for a barbecue in Cape Town?",
    options: ["Barbie", "Braai", "Grill-up", "Cookout"],
    correctAnswer: 1,
    funFact: "National Braai Day is celebrated on 24 September — Heritage Day!"
  },
  {
    question: "Which Cape Town market is famous for its food stalls on weekends?",
    options: ["Neighbourgoods Market", "Greenmarket Square", "Blue Shed Market", "Bay Harbour Market"],
    correctAnswer: 0,
    funFact: "The Old Biscuit Mill's Neighbourgoods Market in Woodstock is a Saturday morning institution."
  },
  {
    question: "What is the name of the famous wine estate in Constantia, one of the oldest in SA?",
    options: ["Spier", "Groot Constantia", "Vergelegen", "Delaire Graff"],
    correctAnswer: 1,
    funFact: "Groot Constantia was established in 1685, making it one of the oldest wine-producing farms in South Africa."
  },
];

export const QUESTIONS_PER_ROUND = 5;
export const TIMER_SECONDS = 10;
