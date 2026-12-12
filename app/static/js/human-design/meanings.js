// Original concise explanations. These are reflective prompts, not diagnoses or predictions.
import {CENTERS,CHANNELS} from './calculator.js';
import {DIGESTION,ENVIRONMENT,PERSPECTIVE,MOTIVATION,COGNITION,SENSE} from './variables.js';
const GATE_ROWS=`Creative expression|What can you make without needing approval?
Direction|Where does your own sense of direction point?
Ordering change|What new structure could emerge from confusion?
Formulating answers|Which explanation actually resolves the question?
Rhythm|What recurring pattern helps you feel grounded?
Emotional boundaries|What kind of closeness feels appropriate right now?
Guidance|How can you guide without taking over?
Contribution|What distinctive contribution is yours to make?
Attention|What small detail deserves sustained focus?
Authentic conduct|When do your actions feel true to yourself?
Ideas|Which ideas are worth sharing, rather than acting on immediately?
Discerning expression|When would speaking, or waiting, serve better?
Listening|What becomes clear when you hear someone fully?
Resources and capability|How can you use available resources meaningfully?
Human diversity|Where can you make room for different rhythms?
Practice and skill|What skill improves through repeated attention?
Opinions|What evidence would change your view?
Improvement|What can be improved without condemning what exists?
Sensitivity to needs|Whose needs are you noticing, including your own?
Presence|What is actually happening in this moment?
Stewardship|Where is control helpful, and where can you share it?
Openness and grace|What makes a receptive conversation possible?
Communicating insight|How can you express a complex idea simply?
Revisiting thoughts|Which recurring thought needs more space rather than force?
Universal care|What would goodwill look like without an agenda?
Persuasion and integrity|How can you influence without distorting the truth?
Nurture|What support is sustainable for both giver and receiver?
Meaningful struggle|Which challenge is worth your effort?
Commitment|What are you genuinely willing to see through?
Desire and feeling|What expectation is shaping your experience?
Influence|How can you lead with consent rather than pressure?
Continuity|What is worth preserving through change?
Reflection and retreat|What experience needs time before it becomes a story?
Personal power|How can you apply energy without forcing others?
Experience and change|What have you learned from trying something different?
Navigating uncertainty|How can you remain present in an unfamiliar situation?
Community agreements|What makes mutual support feel fair?
Purposeful resistance|What principle is worth standing for?
Provocation|What useful question might disrupt a stale pattern?
Rest and reciprocity|What balance between work and rest feels sustainable?
Imagination|Which possibility would you like to explore?
Completion|What needs to finish before you begin again?
Insight|What realization needs time to become communicable?
Pattern recognition|What from the past is relevant now?
Gathering resources|How might shared resources serve the group?
Embodied discovery|What does lived experience teach you beyond theory?
Making sense of experience|What changes when you reinterpret a difficult experience?
Depth|What knowledge is useful when put into practice?
Principles|What shared agreement supports belonging?
Responsibility and values|Which responsibility is genuinely yours?
Initiation|How do you respond to a sudden challenge?
Stillness|What becomes possible when you stop rushing?
Beginnings|Which new cycle is ready to begin?
Aspiration|What ambition is aligned with your values?
Emotional freedom|What happens when you allow feelings to move?
Storytelling|Which experience can be shared in a meaningful story?
Intuitive awareness|What immediate perception is worth noticing without assuming it is infallible?
Vitality and improvement|What change would make life feel more alive?
Intimacy and connection|What helps build trust and mutual openness?
Limits and innovation|What can be created within a real constraint?
Inner inquiry|Which mystery can you hold without demanding certainty?
Precision|Which concrete detail would make your idea clearer?
Questioning|Which assumption deserves a careful test?
Images and confusion|What pattern might emerge if you let uncertainty settle?`.split('\n').map(x=>x.split('|'));
// Original companion reflections; not the official Gene Keys Shadow/Gift/Siddhi vocabulary.
const REFLECTIONS=`Performing for approval|Create for its own sake
Following borrowed direction|Trust a meaningful orientation
Forcing order prematurely|Let a workable pattern emerge
Clinging to a single answer|Remain curious and revise
Rigid routine|Find a flexible rhythm
Defensiveness around closeness|Honor boundaries with warmth
Commanding rather than guiding|Lead through willing participation
Comparing contributions|Offer your distinctive work
Scattered attention|Give care to one relevant detail
Imitating others|Act from integrity
Drowning in ideas|Share what illuminates experience
Speaking to fill silence|Choose words with care
Hearing only what you expect|Listen with openness
Hoarding resources or energy|Use capability generously
Demanding uniformity|Welcome varied human rhythms
Confusing enthusiasm with mastery|Cultivate skill through practice
Mistaking an opinion for fact|Hold a reasoned view lightly
Fault-finding|Improve without contempt
Ignoring needs or overextending|Balance care and reciprocity
Living in anticipation|Meet the present directly
Controlling every outcome|Share stewardship responsibly
Withdrawing behind a social mask|Meet others with sincere receptivity
Obscuring a simple insight|Express clarity without force
Ruminating in circles|Give insight room to settle
Conditional regard|Extend goodwill freely
Manipulating perceptions|Communicate persuasively and honestly
Taking on every need|Offer sustainable nourishment
Seeking difficulty for its own sake|Choose worthwhile challenges
Agreeing without commitment|Give a considered and genuine yes
Demanding a particular outcome|Allow desire without attachment
Seeking status over service|Guide with consent
Clinging to the past|Preserve what remains valuable
Retreating without reflection|Integrate experience privately
Using strength to dominate|Apply power constructively
Chasing novelty endlessly|Learn from change and integration
Avoiding difficult experiences|Meet uncertainty with patience
Keeping unfair accounts|Build equitable agreements
Fighting without purpose|Stand for meaningful principles
Provoking for attention|Challenge assumptions constructively
Overworking or isolating|Balance independence and mutual support
Escaping into fantasy|Imagine possibilities with grounding
Holding on past completion|Close a cycle with gratitude
Demanding others understand at once|Translate insight patiently
Repeating old assumptions|Recognize patterns without prejudice
Accumulating without sharing|Organize resources for mutual benefit
Disregarding lived experience|Learn through grounded participation
Getting stuck in a painful story|Reframe experience without denial
Never feeling prepared enough|Put hard-won knowledge to use
Imposing principles on others|Uphold values with compassion
Taking on every responsibility|Care for what is genuinely yours
Treating shock as proof of worth|Respond to challenge with humility
Confusing stillness with stagnation|Allow rest to become attention
Beginning without intention|Choose a meaningful new cycle
Equating ambition with worth|Align aspiration with contribution
Resisting emotional change|Make space for emotional freedom
Seeking stimulation without meaning|Tell stories that deepen understanding
Assuming every intuition is correct|Notice signals and check them
Criticizing life instead of engaging|Improve with enthusiasm
Forcing closeness|Build intimacy through mutual trust
Resenting constraints|Create within reality
Forcing certainty about mystery|Remain open to not knowing
Getting lost in details|Use precision in service of clarity
Doubting everything indiscriminately|Question with discernment
Rushing to explain confusion|Let understanding emerge gradually`.split('\n').map(x=>x.split('|'));
export const GATES=Object.fromEntries(GATE_ROWS.map(([title,question],i)=>[i+1,{title,question,challenge:REFLECTIONS[i][0],aspiration:REFLECTIONS[i][1]}]));
const LINE=['Investigation: seek a foundation before committing.','Natural aptitude: allow space for abilities to emerge.','Experimentation: learn through trial, revision and direct experience.','Relationships: explore how trust and networks shape opportunities.','Practical influence: notice projections and clarify expectations.','Perspective: learn from experience and model what has become meaningful.'];
const TYPES={Projector:'This type emphasizes recognition, guidance and selective engagement.',Generator:'This type emphasizes sustained engagement with activities that evoke a response.','Manifesting Generator':'This Generator subtype emphasizes responsive engagement with a capacity to express or act quickly.',Manifestor:'This type emphasizes initiating action and communicating its effects to others.',Reflector:'This type emphasizes observing context and allowing time for changing perspectives.'};
const AUTH={Emotional:'Give feelings time to settle before major decisions.',Sacral:'Notice the immediate embodied response to a concrete option.',Splenic:'Notice immediate perceptions of safety and fit; do not assume intuition is infallible.','Ego Manifested':'Reflect on what you genuinely want and can commit to.','Ego Projected':'Consider whether a commitment is truly desired, rather than undertaken for approval.','Self-Projected':'Speaking a decision aloud may help you recognize your own direction.','Mental / Environmental':'Explore decisions by talking them through in supportive settings; the framework does not treat thought alone as inner authority.',Lunar:'The framework suggests allowing a full lunar cycle for significant decisions; practical deadlines and safety still matter.'};
const CENTER={Head:['Head','Questions, inspiration and pressure to find answers.'],Ajna:['Ajna','Conceptualizing, interpreting and forming views.'],Throat:['Throat','Expression, communication and translating experience into action.'],G:['G / Identity','Identity, direction and love as symbolic themes.'],Heart:['Heart / Ego','Will, commitments and material exchange.'],Spleen:['Spleen','Instinct, immediate awareness and perceived safety.'],Sacral:['Sacral','Sustained energy, responsiveness and life force.'],Solar:['Solar Plexus','Emotion, sensitivity and changing emotional states.'],Root:['Root','Pressure, momentum and grounding.']};
const PLANETS={Sun:'Primary theme of expression.',Earth:'Grounding and balance for the Sun theme.','North Node':'A symbolic orientation toward a developing life context.','South Node':'A symbolic orientation toward a familiar or earlier life context.',Moon:'Drive and impetus.',Mercury:'Communication and articulation.',Venus:'Values and relational themes.',Mars:'Development through experience.',Jupiter:'Principles and growth.',Saturn:'Responsibility and learning through limits.',Uranus:'Individuality and departure from convention.',Neptune:'Mystery, ambiguity and imagination.',Pluto:'Deep change and recurring themes.'};
const CHANNEL_NAMES=['Inspiration','The Beat','Mutation','Logic','Rhythm','Intimacy','The Alpha','Concentration','Awakening','Exploration','Perfected Form','Curiosity','Openness','The Prodigal','The Wavelength','Acceptance','Judgment','Synthesis','Charisma','The Brainwave','Money','Structuring','Awareness','Initiation','Surrender','Preservation','Struggle','Discovery','Recognition','Transformation','Power','Transitoriness','Community','Emoting','Maturation','Abstraction'];
const CHANNEL_MAP=Object.fromEntries(CHANNELS.map((pair,i)=>[pair.join('-'),CHANNEL_NAMES[i]]));
const BASIC={Strategy:'The system’s suggested style of engaging with opportunities. Use it as a reflective lens, not a rule that overrides practical judgment.',Signature:'A symbolic theme used to reflect on experiences of alignment.', 'Not-self theme':'A symbolic theme used to notice friction. It is not a mental-health label.',Definition:'The number of connected groups of defined centers. A single definition is one connected group; split definitions contain separate groups.', 'Incarnation cross':'The four Sun and Earth gates at birth and at the Design instant. The cross name is a traditional life-theme label, not a prediction or an obligation.', 'Design sense':'A tone-based symbolic sensory orientation. It is not a measurement of sensory ability.', Sense:'A Personality Sun tone label associated with how awareness is framed, not a psychological diagnosis.'};
const ENV_TEXT=['Sheltered spaces and a sense of protected access.','Places of exchange, variety and resources.','Spaces where ingredients, ideas or materials are transformed.','Height, overview and distance from immediate activity.','Corridors of movement, sound and communication.','Edges and transitions between different settings.'];
const DET_TEXT=['Sequence and variety in intake.','Familiarity or openness when selecting what to take in.','Temperature as a symbolic focus.','Movement and atmosphere during intake.','Sound and quiet as aspects of the setting.','Light and visibility as aspects of the setting.'];
const PERS_TEXT=['Notice essentials and what supports continuity.','Notice openings and what could become possible.','Notice agency, influence and relationships of power.','Notice desires and what appears to be missing.','Notice patterns, likelihood and plausible outcomes.','Notice the particular and personally meaningful.'];
const MOT_TEXT=['Notice uncertainty and what might require preparation.','Notice possibilities without rushing to force an outcome.','Notice aspirations and the urge to realize them.','Notice what is necessary in a situation.','Notice responsibility and how you can contribute.','Notice experience without needing a predetermined agenda.'];
const SENSE_TEXT=['Awareness through a sense of stability.','Awareness through questions and uncertainty.','Awareness through readiness for action.','Awareness through observation and stillness.','Awareness through evaluating distinctions.','Awareness through allowing experience to be as it is.'];
const COG_TEXT=['Smell','Taste','External visual detail','Internal imagery','Felt impressions','Contact and tactile impressions'];
export function gateMeaning(g,chart){const data=GATES[g];if(!data)return null;const name=Object.keys(CENTERS).find(c=>CENTERS[c].includes(g));const acts=['design','personality'].flatMap(side=>(chart?.[side]||[]).filter(a=>a.gate===g).map(a=>`${side==='design'?'Design':'Personality'} ${a.body} ${a.gate}.${a.line}`));return {title:`${String.fromCodePoint(0x4dc0+g-1)}  Gate ${g} · ${data.title}`,body:`A symbolic theme in the ${CENTER[name][0]} center. ${data.question}\n\nContemplative companion (original reflections, not official Gene Keys labels):\nChallenge: ${data.challenge}.\nGift: ${data.title}.\nAspiration: ${data.aspiration}.\n\n${acts.length?'Your activations: '+acts.join('; ')+'.':'Not activated in this natal chart.'}`,key:g};}
export function centerMeaning(c,chart){const [name,text]=CENTER[c]||[];if(!name)return null;return {title:name,body:`${text}\n\n${chart.defined_centers.includes(c)?'Defined: connected through at least one complete activated channel.':'Undefined: no complete activated channel connects this center in the natal chart.'}\n\nNeither state is better than the other; this is symbolic geometry, not anatomy.`};}
export function channelMeaning(a,b,chart){const k=[a,b].sort((x,y)=>x-y).join('-'),pair=CHANNELS.find(x=>x.join('-')===k);if(!pair)return null;return {title:`${a}–${b} · ${CHANNEL_MAP[k]||'Channel'}`,body:`Connects ${GATES[a].title.toLowerCase()} and ${GATES[b].title.toLowerCase()}. ${chart.channels.some(x=>x.join('-')===k)?'Both gates are activated, defining this channel.':'One or both gates are inactive; this is not a defined channel.'}\n\n${GATES[a].question} ${GATES[b].question}`};}
export function activationMeaning(side,a){return {title:`${side==='design'?'Design':'Personality'} ${a.body} · ${a.gate}.${a.line}`,body:`${PLANETS[a.body]}\n\nGate ${a.gate} — ${GATES[a.gate].title}. ${GATES[a.gate].question}\n\nLine ${a.line}: ${LINE[a.line-1]}\nColor ${a.color}, tone ${a.tone}, base ${a.base} (provisional subdivisions). ${side==='design'?'Design uses the earlier solar-arc instant.':'Personality uses the birth instant.'}`,key:a.gate};}
export function valueMeaning(label,value,chart){let body=BASIC[label]||'';if(label==='Type')body=TYPES[value];if(label==='Authority')body=AUTH[value];if(label==='Strategy')body=({'Wait for the invitation':'Consider recognition and consent before entering significant commitments or advisory roles. This does not require passivity or waiting for permission to live your life.','Wait to respond':'Notice your response to a real option or event rather than treating every idea as an obligation.','Inform before acting':'Communicate intended actions to the people affected by them; informing is not the same as seeking permission.','Wait a lunar cycle':'Allow time to explore how your perspective changes; do not postpone urgent practical or safety decisions.'})[value]||body;if(label==='Signature')body=({'Success':'Reflect on when your contributions are recognized and meaningful.','Satisfaction':'Notice experiences that feel fulfilling rather than merely busy.','Peace':'Notice when action feels free of unnecessary resistance.','Surprise':'Notice the unexpected possibilities that emerge through experience.'})[value]||body;if(label==='Not-self theme')body=({'Bitterness':'Reflect on where recognition, participation or expectations may feel out of balance.','Frustration':'Reflect on whether your effort is going toward something you actually want to engage with.','Anger':'Reflect on obstacles, boundaries and how your decisions affect others.','Disappointment':'Reflect on the difference between your expectations and what a setting actually offers.'})[value]||body;if(label==='Profile')body=chart.profile.map(x=>`Line ${x}: ${LINE[x-1]}`).join('\n');if(label==='Incarnation cross')body+=`\n\n${chart.cross_gates.map(g=>`Gate ${g}: ${GATES[g].title}`).join('\n')}`;if(label==='Digestion'){const i=DIGESTION.findIndex(x=>x.includes(value));body=DET_TEXT[i]+' This is a symbolic reflection, not dietary or medical guidance.';}if(label==='Environment'){const i=ENVIRONMENT.findIndex(x=>x.includes(value));body=ENV_TEXT[i]+' Consider what feels supportive in your actual circumstances; no relocation is prescribed.';}if(label==='Perspective')body=PERS_TEXT[PERSPECTIVE.indexOf(value)];if(label==='Motivation')body=MOT_TEXT[MOTIVATION.indexOf(value)];if(label==='Sense')body+=' '+SENSE_TEXT[SENSE.indexOf(value)];if(label==='Design sense')body+=' '+COG_TEXT[COGNITION.indexOf(value)];if(label==='Variable')body='Four arrows describe orientation within the Human Design convention: left for tones 1–3 and right for tones 4–6. The arrows use Design Sun, Design North Node, Personality Sun and Personality North Node respectively. They are not personality tests.';if(label==='Transference')body='A paired motivational theme in the tradition, offered as a prompt to notice shifts in perspective, not a judgment.';if(label==='Substructure')body='Each gate has six lines, each line six colors, each color six tones, and each tone five bases. These finer positions are sensitive to birth time and ephemeris choices; base is particularly provisional.';return {title:`${label} · ${value}`,body:body||'A symbolic Human Design category for reflection.'};}
