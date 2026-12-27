// Which picture goes with which word: the files are in static/pictures, made by scripts/pictures/build.mjs from
// Microsoft's Fluent Emoji and a few simple drawings of our own (scripts/pictures/drawings.mjs).
// One entry is "word" (the picture has the same name) or "word=picture". A word without an entry has no picture: a
// wrong or vague picture teaches less than none.

function table(text: string): Record<string, string> {
  return Object.fromEntries(
    text
      .trim()
      .split(/\s+/)
      .map((entry) => [entry.split("=")[0], entry.split("=")[1] ?? entry]),
  );
}

/** Pictures that show just what the word means, so a game can ask about them. */
export const exactPictures = table(`
  cat bed cup shop=convenience-store chair hello=waving-hand morning=sunrise night=night-with-stars
  yes=check-mark-button no=cross-mark man woman doctor=health-worker teacher student=pupil seat city=cityscape email=e-mail
  zero=number-0 one=number-1 two=number-2 three=number-3 four=number-4 five=number-5 six=number-6 seven=number-7
  eight=number-8 nine=number-9 ten=number-10 eleven=number-11 twelve=number-12 twenty=number-20 thirty=number-30
  forty=number-40 fifty=number-50 hundred=number-100 pound dollar=dollar-banknote old=older-person young=child
  red=colour-red blue=colour-blue green=colour-green yellow=colour-yellow orange=colour-orange purple=colour-purple
  pink=colour-pink brown=colour-brown black=colour-black white=colour-white grey=colour-grey
  phone=telephone mobile=mobile-phone key bag=handbag book=blue-book table umbrella pen bottle school pencil desk board
  notebook page=page-facing-up read=reading write=writing-hand wallet watch glasses headphones=headphone
  charger=electric-plug dog bird rabbit mouse horse cow
  boy girl person=person-standing people family parents sister brother son daughter grandmother=old-woman
  grandfather=old-man husband wife
  monday=day-1 tuesday=day-2 wednesday=day-3 thursday=day-4 friday=day-5 saturday=day-6 sunday=day-7 weekend=day-weekend
  week=day-week today tomorrow yesterday the-day-after-tomorrow
  january=month-1 february=month-2 march=month-3 april=month-4 may=month-5 june=month-6 july=month-7 august=month-8
  september=month-9 october=month-10 november=month-11 december=month-12 birthday=birthday-cake
  spring=tulip summer autumn=fallen-leaf winter=snowman
  water bread apple=red-apple rice=cooked-rice milk=glass-of-milk tea=teapot coffee=hot-beverage egg chicken=poultry-leg
  fish fruit juice=beverage-box
  shirt shoes=mans-shoe jacket t-shirt dress skirt coat jumper socks hat=womans-hat trousers jeans
  head hand=raised-hand eye foot ear nose mouth arm=flexed-biceps leg tooth
  hungry=drooling-face chef=cook engineer=mechanic tired=yawning-face happy=grinning-face-with-smiling-eyes
  sun=sun-with-face moon=crescent-moon artist box=package baby car=automobile bike=bicycle laptop shower
  passport camera big small cheap expensive sad=crying-face fast=racing-car slow=snail
  time=mantelpiece-clock oclock=three-oclock quarter half first=1st-place-medal second=2nd-place-medal
  third=3rd-place-medal drive=oncoming-automobile finish=chequered-flag start=play-button home=house-with-garden
  wake-up=alarm-clock get-dressed midnight closed=locked
  always=often-5 usually=often-4 often=often-3 sometimes=often-2 never=often-0
  eat=fork-and-knife drink=cup-with-straw sleep=sleeping-face watch-verb=television love=red-heart
  sunny=sun cloudy=cloud windy=wind-face rain=cloud-with-rain snow=cloud-with-snow hot=hot-face cold=cold-face
  warm=sun-behind-small-cloud
  bank supermarket=shopping-cart pharmacy hospital library=books park station post-office
  restaurant=fork-and-knife-with-plate museum=classical-building cinema road=motorway bridge=bridge-at-night river corner
  under next-to between behind in-front-of opposite left=left-arrow right=right-arrow straight-on=up-arrow far near
  traffic-lights walk=person-walking bus train airport=airplane-departure taxi plane=airplane boat=sailboat
  underground=metro ride=person-biking ticket single return entrance exit toilet lift=elevator stairs floor
  map=world-map information photo=framed-picture
  vegetables meat=cut-of-meat potato tomato carrot onion cheese=cheese-wedge pasta=spaghetti soup banana fridge sugar salt
  butter oil spicy=hot-pepper chocolate=chocolate-bar cake=shortcake ice-cream=soft-ice-cream sandwich salad=green-salad
  waiter=person-in-tuxedo menu packet tin=canned-food jar glass kilo litre slice=pizza medium=size-m large=size-l
  present=wrapped-gift card=credit-card money=money-bag pay coin banknote=pound-banknote change receipt price=label
  cut=kitchen-knife pan bowl=bowl-with-spoon spoon plate house flat kitchen bathroom=bathtub living-room=couch-and-lamp
  sofa armchair lamp shelf wardrobe mirror cupboard window door town=houses village upstairs downstairs
  quiet=shushing-face noisy=loudspeaker balcony grandparents grandchildren tall short curly=person-curly-hair
  blond=person-blonde-hair beard=person-beard clean=sparkles wash=soap dishes rubbish=wastebasket housework=broom
  dance=woman-dancing sing=microphone draw=crayon paint=paintbrush game=video-game computer=desktop-computer
  swim=person-swimming run=person-running climb=person-climbing ski=skier football=soccer-ball tennis basketball
  yoga=person-in-lotus-position gym=person-lifting-weights win=trophy wait=hourglass-not-done
  question=red-question-mark who where when why=thinking-face music=musical-notes singer guitar piano=musical-keyboard
  film=clapper-board theatre=performing-arts party=party-popper busy=person-juggling idea=light-bulb
  job=briefcase farmer driver=oncoming-bus pilot police-officer office=office-building factory homework=memo maths=abacus
  science=microscope art=artist-palette form=clipboard date-of-birth male=male-sign female=female-sign
  capital-letter=input-latin-uppercase signature send=outbox-tray receive=inbox-tray attach=paperclip
  move=delivery-truck market different call=telephone-receiver message=speech-balloon
  angry=angry-face worried=worried-face scared=fearful-face surprised=astonished-face bored=unamused-face
  face=slightly-smiling-face neck shoulder finger=index-pointing-up stomach knee toe temperature=thermometer
  sick=nauseated-face cold-illness=sneezing-face flu=face-with-thermometer appointment medicine pill cream=lotion-bottle
  plaster=adhesive-bandage once twice before after exercise=person-cartwheeling smoke=cigarette fast-food=hamburger
  ambulance accident=collision fire police=police-car careful=warning body heart=anatomical-heart
  beach=beach-with-umbrella find think=thinking-face fly=small-airplane good=thumbs-up bad=thumbs-down
  shopping=shopping-bags picnic=basket barbecue=meat-on-bone chat graduate=student get-married=ring
  sea=water-wave mountain=snow-capped-mountain island=desert-island lake hotel suitcase=luggage pack dream=thought-balloon
  diary calendar=spiral-calendar dentist cancel text=mobile-phone-with-arrow on-time biscuit=cookie flight
  camping tent forecast celebrate=partying-face wedding festival=circus-tent candle fireworks goal=bullseye
  improve=chart-increasing confident=smiling-face-with-sunglasses
`);

/** Pictures that only suggest the meaning, shown beside the word and its translation. */
const hintPictures = table(`
  see=eyes goodbye=hand-with-fingers-splayed hi=waving-hand afternoon evening=sunset name=badge first-name=badge-first
  surname=badge-last friend=people-hugging meet=handshake nice=smiling-face country=globe-showing-europe-africa
  letter=input-latin-lowercase spell=input-latin-letters address=sign-at dot=sign-dot double=sign-double
  please=pleading-face thank-you=folded-hands sorry=downcast-face-with-sweat excuse-me=person-raising-hand late
  neighbour=houses number=input-numbers colour=rainbow open=open-book close=closed-book listen look=eyes
  animal=paw-prints pet mother=woman father=man day=sun month=calendar like=thumbs-up fine=slightly-smiling-face
  wear=get-dressed hair=person-red-hair hurt=face-with-head-bandage back help=ring-buoy repeat=repeat-button
  slowly=turtle say=speech-balloon english=greeting-en
  ill=face-with-medical-mask early=sunrise-over-mountains nationality=identification-card language=globe-with-meridians
  speak=speaking-head spanish=greeting-es french=greeting-fr portuguese=greeting-pt arabic=greeting-ar
  chinese=greeting-zh hindi=greeting-hi bengali=greeting-bn hour=one-oclock university=graduation-cap child
  breakfast=cooking new=new-button easy=sum-easy difficult=sum-hard date=tear-off-calendar year born=hatching-chick
  work=technologist get-up lunch=bento-box dinner=fork-and-knife-with-plate cook=cooking leave=leaving
  arrive=airplane-arrival timetable minute=stopwatch play=soccer-ball hear hate=broken-heart weather=sun-behind-rain-cloud
  cool=leaf-fluttering-in-wind degree street square=fountain building=department-store centre=bullseye
  turn=right-arrow-curving-up cross=children-crossing stop=bus-stop platform=station journey=railway-track
  next=next-track-button adult=person-standing tourist=camera-with-flash favourite=star delicious=face-savoring-food
  sweet=lollipop vegetarian=broccoli cafe=hot-beverage bill=receipt piece=chocolate-bar
  look-for=magnifying-glass-tilted-left size=sizes buy=shopping-bags cost=label cash=pound-banknote mix=bowl-with-spoon
  add=plus boil room=door bedroom=bed garden=sunflower comfortable=armchair married=ring
  kind=smiling-face-with-hearts friendly=hugging-face funny=face-with-tears-of-joy shy=face-with-peeking-eye
  clever=nerd-face lazy=sloth hard-working=honeybee polite=person-bowing beautiful=rose dear=love-letter
  rent view=national-park hobby=puzzle-piece free-time=sunglasses enjoy=beaming-face-with-smiling-eyes
  relax=person-taking-bath fun=roller-coaster interesting=face-with-monocle exciting=star-struck
  boring=expressionless-face jump=kangaroo sport=sports-medal team=busts-in-silhouette learn=brain
  answer=check-box-with-check what how=person-shrugging song=musical-note band=drum actor=performing-arts
  invite=love-letter concert=studio-microphone tonight=night-with-stars together=people-hugging
  nurse=woman-health-worker receptionist=bellhop-bell manager=office-worker company=office-building break=hot-beverage
  study=studying history=scroll exam=hundred-points pass=check-mark-button not=prohibited postcode=postbox
  sign=fountain-pen reply=right-arrow-curving-left online=wireless fresh=leafy-green hold-on=raised-hand
  nervous=grimacing-face excited=star-struck throat=neck cough=face-with-medical-mask headache=face-with-head-bandage
  stomach-ache=stomach sore=neck patient=person-in-bed rest=zzz healthy unhealthy=french-fries fit=person-running
  emergency=sos-button dangerous=skull-and-crossbones quickly=dashing-away strong=flexed-biceps energy=battery
  stretch=person-gesturing-ok screen=desktop-computer match=stadium give sit=chair great=clapping-hands
  amazing=exploding-head wonderful=glowing-star lovely=smiling-face-with-heart-eyes stay-in=couch-and-lamp
  grow-up=seedling famous=star retire=older-person die=headstone story=open-book luckily=four-leaf-clover
  holiday=palm-tree abroad=globe-showing-americas sightseeing=tokyo-tower souvenir=nesting-dolls hope=crossed-fingers
  save=saving future=crystal-ball outside=deciduous-tree maybe=person-shrugging travel=travelling
  invitation=incoming-envelope congratulations=confetti-ball new-year=bottle-with-popping-cork
  progress=chart-increasing level=antenna-bars
`);

/** The picture for a word of the word bank, if it has one. */
export function pictureOf(wordId: string): string | undefined {
  return exactPictures[wordId] ?? hintPictures[wordId];
}

/** Every picture the app can show, for the check that each one exists. */
export const allPictures = [...new Set([...Object.values(exactPictures), ...Object.values(hintPictures)])];
