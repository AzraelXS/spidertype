// Spidertype · words: short, friendly words. Lessons and the fly hunt use the ones made only of keys learned so far.
(function (ST) {
  ST.WORDS = `a as ad ask asks add adds all alas dad dads sad lad lads lass fad fall falls salad flask
had has hall halls half glad gas flag flags dash flash glass shall lash slash haha hash saga
he she see seal sea said side slide jelly egg eggs leg legs lie like lake kid kids hid hide seed feed feel deal idea ideas led lid did die fish dish silk safe leaf life field shelf shield giggle jiggle desk hill kill skill hell
fur sure rude rug ruler hair ears dear hear bird red read rush girl real fire far hard dark sugar large laugh fruit skirt surf dragged drag huge glue juice
tiger tree tea the they that tall start star stars this three late eat eats rat treat tail light right night tight little yes yell year yard fly tray sky dry try day say sister letter kettle fairy jelly turtle
hop hops wow who how two too to go good food foot wood wool worm owl hello yellow world told gold tower flower water weird wild work growl grow shrug twirl story rooster orange
pop up put pig pigs pet pie pip please play purple pop paper puddle quiet quilt squid squash squirt queue tulip soup sleep spider potato pirate poke popup purr help happy jump
me my mum mud mouse moon milk move more smile room home mouth drum plum mermaid magic seven love have give over five vest volcano very
bug bugs big bat bed bee ball book bounce bubble nose nap nut sun run fun rain snow bunny banana button number night green brown not no in on under never bone
cat cats car can cake cow cup candy circle cloud duck neck sock rock clock chicken princess castle ice nice pancake cocoa
fox box six mix fix wax taxi extra next exit
zoo zip zap zoom buzz fuzz fuzzy dizzy lazy pizza zebra zigzag puzzle wizard maze
web webs wand spell spells potion dragon witch robot hat frog toad crown rainbow backflip rocket window silly wiggle pickle noodle monkey penguin elephant dinosaur butterfly adventure`.split(/\s+/)
    .filter((w, i, a) => a.indexOf(w) === i && !['kill', 'hell', 'die'].includes(w));

  // letters shuffled together at random can spell things: these are never dealt
  const RUDE = /ass|a55|arse|sex|fuk|fuc|fuq|shi?t|tit|cum|fag|dik|dic|kkk|poo|pee|wee|bum|coc|cok|nig|kil|die|fat|hor|cun|cnt|piss|pis|slu|gay|jew|god|gun|rap/i;
  ST.rude = s => RUDE.test(s);

  ST.LINES = {
    silly: ['a spider in a hat', 'my cat ate the moon', 'the frog can dance', 'six bugs on a rug', 'a pig in a purple wig', 'the robot likes jam', 'jump over the puddle', 'a dragon with a cold', 'fuzzy socks for eight feet', 'we fly to the moon', 'a wizard lost his wand', 'the owl ate my pizza', 'zip zap goes the wand', 'quiet as a tiny mouse', 'the queen has a pet squid', 'five foxes in a taxi', 'a very brave banana', 'do not tickle the dragon', 'the cow jumps in mud', 'eight legs run very fast'],
    dots: ['I like pie.', 'The web is big.', 'We hop, skip, and jump.', 'My frog is green.', 'Red, blue, and pink.', 'It is raining cats.', 'I see a tiny bug.', 'Eggs, jam, and toast.', 'She has a magic hat.', 'Up, down, and all around.'],
    ask: ['Who are you?', 'I can do it!', 'Where is my hat?', 'Wow, a dragon!', 'Do frogs sing?', 'Look out!', 'Is it magic?', 'Hop on!', 'Can a spider dance?', 'Yes, it can!', 'What was that?', 'Boo!'],
    quote: ["It's a trap!", "Don't wake the owl.", 'She said "hello".', "I can't stop giggling.", 'The sign said "boo".', "That's my wand.", 'He yelled "jump!"', "Let's cast a spell."],
    story: ['The spider put on a hat.', '"Now I am a wizard," it said.', 'It waved a tiny wand.', 'Zap! The frog turned pink.', '"Oh no," said the frog.', "Don't worry, it wears off!", 'They ate cake on the moon.', 'Then they flew home to bed.', 'Can you keep a secret?', 'The owl knows magic too.'],
    count: ['8 legs', '2 hats', '10 frogs', '3 pigs and 4 cows', '7 days', '365 days', '24 hours', '100 bugs', '1, 2, 3, go!', '9 lives', '6 fat snails', '5 gold stars', 'I am 7 years old.', '10, 9, 8, 7, 6, 5'],
  };
})(globalThis.ST);
