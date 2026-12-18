# Lifting Table art, batch 3 (source images only)

1000 slots, 998 painted sources for art-batch3.json (this branch), one per item, 384x512 8-bit non-interlaced RGB PNG, named by the
sheet's `file`. Never merged into main.

Made like batch 2: Krea 2 Turbo (8 steps, 768x1024, Lanczos down to 384x512), two takes an item (seed 7501 = the sheet prompt, seed 7502 =
prompt + `style_b`), auto-picked on the 27x36 grid of a Python port of import-art.mjs (crop null, chroma 2, colors 10, min 3; matched the
batch-2 importer on 390/390 pictures), then the batch-2 background snap (bgsnap) on every file. White, cream, silver and yellow subjects sit on
soft medium sky blue (#8babc5); the rest rotate the pale grounds, skipping one that matches the subject. Every item's `prompt` is exactly what
was painted for the kept take, and `seed` says which take.

## Subjects

64 themes (count): orchard 24, vegpatch 14, flowers 28, bugs 12, farm 4, farmyard 8, woodland 14, birds 28, pond 10, seaside 13, undersea 21, baking 15, pantry 8, textiles 9, village 9, weather 5, travel 4, toys 22, seasons 13, music 35, kitchen 30, vehicles 31, dinos 17, space 20, camping 17, shed 14, buildings 20, sweets 20, sports 26, jungle 27, arctic 19, desert 24, school 19, bathtime 14, savanna 23, pets 24, bedtime 15, fairytale 19, breakfast 8, dressup 35, circus 11, construction 17, playground 12, plants 6, outback 21, artroom 10, cafe 26, treasure 12, shapes 14, boats 17, spooky 10, east 15, knights 13, clocks 7, containers 8, winter 7, alpine 9, doctor 5, workshop 9, wardrobe 9, home 13, puddings 11, gadgets 10, nursery 8

## Status (per item in the sheet)

- `kept` 713: first pick passed review.
- `redone` 112: reworded and repainted (same subject).
- `swapped` 173: subject replaced after painting (same n and filename; the sheet has the new name and subject).
- `empty` 2: **850** and **852** (both boats). Their last tries (fishing boat, swim fins) converted to blobs; no file, left out of `order`.

Every one of the 1000 slots was eyeballed on conversion sheets (painting, 18x24, 27x36), and every repaint went through its own review pass.

## Order suggestion

`order` lists the 998 painted items: seeded shuffle (seed 3003), no two neighbours from the same theme.

## Look-alikes to watch when planning chapters

Same-theme pairs that keep >= 0.6 of their subject cells alike at one size (the repo's batch-2 chapter rule). They only fail if the planner puts
both in one chapter at one size. 47 pairs in all; the ones at 0.65 or more:

- 303 Oven glove ~ 325 Pedal bin (0.76)
- 643 Pillow ~ 647 Nightcap (0.73)
- 469 Boxing glove ~ 479 Ping pong bat (0.73)
- 838 Diamond shape ~ 847 Half circle (0.72)
- 834 Heart ~ 843 Octagon (0.72)
- 412 Garden gloves ~ 420 Water butt (0.72)
- 950 Denim jacket ~ 952 Jeans (0.71)
- 231 Jigsaw piece ~ 247 Toy elephant (0.70)
- 567 Lunchbox ~ 580 Tape dispenser (0.69)
- 468 Rugby ball ~ 470 Baseball glove (0.69)
- 397 Sleeping bag ~ 398 Water carrier (0.69)
- 8 Lime ~ 16 Durian (0.68)
- 298 Colander ~ 306 Kitchen timer (0.68)
- 964 Bean bag ~ 967 Chest of drawers (0.67)
- 642 Alarm clock ~ 645 Hot water bottle (0.67)
- 582 Soap ~ 593 Shower cap (0.67)
- 306 Kitchen timer ~ 311 Cake tin (0.67)
- 170 Dumbo octopus ~ 172 Blobfish (0.67)
- 835 Star ~ 839 Hexagon (0.66)
- 686 Beret ~ 699 Bobble hat (0.66)
- 267 Upright piano ~ 282 Conga drum (0.66)
- 235 Wooden die ~ 240 Shape sorter (0.66)
- 684 Top hat ~ 711 Graduation cap (0.65)
- 303 Oven glove ~ 310 Tea towel (0.65)
Across themes there are many more (generic one-colour blobs); those only matter if a chapter mixes themes.

## Swaps (n: original -> final subject; 183 slots)

- 13 Lemon tree -> Orange tree
- 37 Brussels sprout stalk -> Rhubarb
- 41 Pansy -> Rose bush (via Poppy)
- 49 Amaryllis -> Stargazer lily (via Tulip)
- 50 Bird of paradise -> Bromeliad
- 61 Snapdragon -> Poinsettia
- 64 Nasturtium -> Ranunculus
- 72 Cicada -> Weevil
- 73 Grasshopper -> Velvet mite [swapped before the full run]
- 77 Millipede -> Glow-worm
- 78 Tarantula -> Scarab (via Shield bug)
- 79 Guinea fowl -> Pig trough (via Mule, Bale of wool)
- 85 Combine harvester -> Pigsty
- 87 Egg box -> Tractor trailer
- 89 Stable door -> Hen house
- 90 Water trough -> Tractor tyre (via Milk pail)
- 93 Moose -> Rosehips
- 98 Pine marten -> Fawn
- 103 Wildcat -> Bracket fungus (via Stoat)
- 105 Blue jay -> Partridge
- 106 Hummingbird -> Ptarmigan
- 107 Stork -> Stork on its nest [swapped before the full run]
- 108 Hoopoe -> Feather duster (via Rhea)
- 112 Blue tit -> Duck decoy
- 113 Chaffinch -> Feather
- 116 Hawk -> Kestrel
- 117 Nuthatch -> Waxwing
- 118 Ostrich -> Wood duck (via Ostrich egg cup, Hen)
- 119 Bee-eater -> Sunbird
- 120 Spoonbill -> Turaco [swapped before the full run]
- 121 Cassowary -> Kea (via Robin)
- 122 Scarlet ibis -> Bird whistle (via Lorikeet, Weaver nest)
- 124 Red-crowned crane -> Red grouse [swapped before the full run]
- 127 Shoebill -> Gosling
- 128 Blue-footed booby -> Frigatebird
- 129 Gannet -> Kakapo
- 131 Albatross -> Nest box (via Frogmouth, Cygnet)
- 134 Pike -> Stepping stones
- 135 Grebe -> Water vole
- 138 Narrowboat -> Toy boat
- 141 Water mill -> Boathouse
- 142 Catfish -> Perch
- 145 Snorkel mask -> Swim ring
- 151 Wave -> Beach umbrella
- 161 Swordfish -> Manta ray
- 170 Sunfish -> Dumbo octopus
- 172 Flounder -> Blobfish
- 173 Salmon -> Triggerfish
- 194 Sardine tin -> Cereal box (via Soup tin)
- 196 Salt pig -> Treacle tin (via Flour bag)
- 199 Jar of olives -> Tin of beans
- 210 Fountain -> Park bench
- 211 Bus shelter -> Litter bin
- 219 Cloud -> Weather house
- 221 Sun behind a cloud -> Barometer (via Ice block)
- 236 Hobby horse -> Wooden horse on wheels [swapped before the full run]
- 237 Kaleidoscope -> Pinwheel
- 238 Hand puppet -> Sock puppet
- 263 French horn -> Loudspeaker
- 271 Tambourine -> Snare drum
- 274 Gong -> Cymbals
- 282 Steel drum -> Conga drum
- 299 Cheese grater -> Juicer (via Teapot, Measuring jug)
- 304 Egg timer -> Saucepan
- 306 Pressure cooker -> Kitchen timer
- 311 Lemon squeezer -> Cake tin
- 325 Rice cooker -> Pedal bin (via Egg cup)
- 342 Milk float -> Road sweeper
- 348 Bullet train -> Golf cart
- 354 Monorail -> Roller coaster car
- 362 Ankylosaurus -> Dinosaur footprint (via Dinosaur bone)
- 364 Parasaurolophus -> Amber
- 368 Plesiosaur -> Trilobite
- 374 Iguanodon -> Dinosaur skull
- 384 Telescope -> Space dog
- 386 Lunar lander -> Spotty planet
- 393 Moon base -> Space station
- 398 Camping stove -> Water carrier
- 403 Smore -> Toasted marshmallow
- 404 Log stack -> Campfire
- 409 Canteen -> Tin mug
- 410 Picnic table -> Rope coil (via Hammock)
- 415 Bird feeder -> Garden sieve (via Hose reel)
- 417 Compost bin -> Plant pots
- 418 Garden trug -> Flower basket
- 419 Sundial -> Grow bag (via Garden trowel)
- 423 Garden kneeler -> Seed packet
- 439 Leaning tower -> Oast house
- 441 Igloo -> Arctic char
- 454 Ice cream sundae -> Bag of sweets (via Chocolate coin)
- 459 Banana split -> Choc ice
- 461 Gumball machine -> Sherbet dip (via Jelly baby)
- 483 Medal -> Cricket ball
- 487 Punchbag -> Curling stone (via Bobsleigh, Snowboard)
- 494 Gorilla -> Leafcutter ant
- 495 Sloth -> Cocoa pod
- 497 Jaguar -> Black panther
- 503 Tapir -> Ackee
- 506 Iguana -> Jackfruit
- 507 Lemur -> Cashew apple
- 508 Crocodile -> Jungle drum (via Pomelo, Starfruit)
- 510 Slow loris -> Rambutan
- 511 Tarsier -> Kinkajou (via Tree kangaroo)
- 515 Pitcher plant -> Spider plant
- 517 Ocelot -> Guava (via Snow leopard cub, Bobcat)
- 537 Wolverine -> Kayak
- 540 Fennec fox -> Bandana (via Saddle)
- 553 Sphinx -> Barrel cactus
- 554 Roadrunner -> Dates (via Rattlesnake)
- 555 Jerboa -> Oasis
- 565 School desk -> Rosette
- 571 Magnifying glass -> Glue stick
- 593 Washbasin -> Shower cap
- 600 Meerkat -> Ostrich chick
- 601 Warthog -> Watering hole (via Toy zebra)
- 602 Gazelle -> Calabash (via Bushbaby)
- 609 Aardvark -> Woven basket
- 610 Secretary bird -> Agama lizard [swapped before the full run]
- 612 Hyena -> Baobab fruit
- 613 Wildebeest -> Marula fruit
- 614 Okapi -> Honey badger (via Hippo calf)
- 615 Mandrill -> Ostrich egg
- 616 Mongoose -> Lion cub
- 624 Ferret -> Cat bed
- 627 Pug -> Hamster ball (via Dog collar)
- 631 Cockatiel -> Pet rock
- 640 Bearded dragon -> Persian cat (via Hamster wheel)
- 650 Toy chest -> Slippers
- 665 Magic mirror -> Treasure map (via Magic carpet)
- 666 Enchanted rose -> Spell book
- 674 Kraken -> Golden egg
- 681 Cereal bowl -> Jam jar
- 699 Sandals -> Bobble hat
- 700 Bonnet -> Lipstick (via Tiara)
- 703 Straw boater -> Wallet
- 707 Fairy wings -> Bunny ears headband
- 715 Ushanka -> Sunglasses
- 743 Skip -> Builder's skip
- 748 Seesaw -> Ball pit
- 749 Sandpit -> Spinning cups (via Swing seat)
- 752 Tyre swing -> Turtle sandpit [swapped before the full run]
- 769 Emu -> Kangaroo sign
- 770 Kookaburra -> Bush hat
- 773 Frilled lizard -> Thorny devil
- 776 Quokka -> Meat pie
- 779 Sugar glider -> Lamington
- 780 Numbat -> Opal (via Joey in a pouch)
- 781 Bilby -> Rock wallaby
- 782 Goanna -> Water tank (via Blue-tongued skink)
- 784 Galah -> Anzac biscuit (via Rosella)
- 785 Possum -> Billy can (via Didgeridoo)
- 787 Easel -> Paint box
- 794 Plaster bust -> Ink pot
- 808 Burrito -> Hot pot
- 814 Curry -> Kebab
- 831 Locket -> Brooch
- 849 Kayak -> Life jacket
- 850 Gondola -> EMPTY (tried Fishing boat)
- 852 Longship -> EMPTY (tried Yacht, Ship's wheel, Banana boat, Lilo, Swim fins)
- 860 Container ship -> Life raft (via Ship's bell, Sea chest)
- 861 Dragon boat -> Porthole (via Paddle steamer, Sailor hat)
- 865 Aircraft carrier -> Pedalo
- 881 Bento box -> Dango
- 887 Geta sandals -> Taiko drum
- 890 Lion dance head -> Red packet
- 891 Stone lantern -> Tanuki
- 894 Suit of armour -> Pennant
- 896 Portcullis -> Tournament tent
- 900 Armoured horse -> Castle key (via Drawbridge)
- 903 Knight's helmet -> War horn
- 911 Stopwatch -> Hourglass
- 925 Snow fort -> Snow shovel
- 929 Ibex -> Ski goggles
- 935 Snow leopard -> Cheese wheel (via Hot chocolate)
- 939 Medicine bottle -> Thermometer
- 942 Spanner -> Toolbelt
- 943 Vice -> Plunger
- 944 Spirit level -> Glue gun
- 958 Poncho -> Skirt
- 965 Umbrella stand -> Goldfish bowl (via Rag rug)
- 969 Rocking chair -> Pouffe [swapped before the full run]
- 970 Dustpan and brush -> Doormat
- 995 Dummy -> Sippy cup

## Lessons

- Thin legs, necks, beaks and outlines (rings, handles, wires, key loops) turn into dots at 18x24; swap rather than reword twice.
- Spots and stripes turn to mush (jaguar, ocelot, okapi, guinea fowl, snow leopard, rattlesnake, toy zebra); busy birds fail often, round
  sitting birds with simple shapes work.
- Long side views get cut off even with "small in the picture with plain background all around"; head close-ups (moose, mule) get cut.
- Cream, white and grey subjects vanish on cream (cygnet, pug, wool); silver vanishes on sky blue; clear glass vanishes everywhere.
- Hats and clothes get painted on a person or figure even with "on its own, nobody wearing it" (boater, tiara, sailor hat); swap them for
  objects that are never worn in the picture.
- Generic single-colour blobs (gummy bear, rucksack, armchair, pedal bin) are what make most look-alike pairs.
