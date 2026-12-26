export default {
  "version": "1.0",
  "games": [
    {
      "id": "1-on-1-basketball",
      "title": "1 on 1 Basketball",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Classic",
      "featured": false,
      "imageFit": "contain",
      "description": "Classic 1v1 Flash streetball showdown. Time your jump shots, swat opponents at the rim, and outscore your rival solo or in local 2-player matches.",
      "tip": "Player 1 moves and jumps with the Arrow Keys and shoots or blocks with Space. Player 2 uses ; / ' / [ / ] + Shift (customizable in Options).",
      "note": "Powered by Ruffle Flash emulation. If the primary source is blocked, a backup switches in automatically.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbwDVKSBVuNK4axJUnLuqHJHWh7EubO4icUJldVaUPoVqjsalm2SB9mCKg7x6f0rU7O6OA/exec",
      "controls": [
        {
          "key": "Arrow Keys",
          "action": "Player 1 Move & Jump"
        },
        {
          "key": "Space",
          "action": "Player 1 Shoot & Block"
        },
        {
          "key": "; / ' / [ / ] + Shift",
          "action": "Player 2 Controls (2P)"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgGi9FTwja5x1zm6R1aGCRFzygW5c15PeYmDtHZ5eJvjF6yEd8wi2bres&s=10",
      "iframeHtml": "<iframe src=\"./games/1-on-1-basketball.html\" title=\"1 on 1 Basketball\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/1-on-1-basketball.html",
        "title": "1 on 1 Basketball",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "1-on-1-soccer",
      "title": "1 on 1 Soccer",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Classic",
      "featured": false,
      "imageFit": "cover",
      "description": "Classic 1v1 Flash head-and-foot soccer showdown. Pick your national team, time jumps and headers, and outscore your opponent before the whistle blows.",
      "tip": "Player 1 moves and jumps with the Arrow Keys (Left / Right / Up). In 2-player matches, Player 2 uses A / D to move and W to jump.",
      "note": "Powered by Ruffle Flash emulation. If the primary source is blocked, a backup switches in automatically.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbxJ3oet4bnNqQK_nqPo6KSwPlvIMR448__kEYKx_WN-QbncNc98PEc-qaFme7l2tbKH/exec",
      "controls": [
        {
          "key": "Arrow Keys",
          "action": "Player 1 Move & Jump"
        },
        {
          "key": "A / D + W",
          "action": "Player 2 Move & Jump (2P)"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMLPZpapEJpGBNlMN1YY54Wh2QFoUFghMll3cqWq5ij1aNcdGGJBnQ-SJs&s=10",
      "iframeHtml": "<iframe src=\"./games/1-on-1-soccer.html\" title=\"1 on 1 Soccer\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/1-on-1-soccer.html",
        "title": "1 on 1 Soccer",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "1v1-lol",
      "title": "1v1.lol",
      "category": "Action",
      "players": "1-2 Players",
      "difficulty": "Competitive",
      "featured": false,
      "imageFit": "cover",
      "description": "Fast-paced third-person tactical building and arena shooter. Construct walls, ramps, and floors mid-duel to outplay opponents.",
      "tip": "Click inside the stage to capture mouse controls. Move with WASD, shoot with Left Click, and build with Z / X / C / V.",
      "note": "Initial WebGL load can take a few seconds. If the primary source is blocked, a backup switches in automatically.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Mouse Click",
          "action": "Aim & Fire"
        },
        {
          "key": "Z / X / C / V",
          "action": "Build structures"
        },
        {
          "key": "Space",
          "action": "Jump"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqbjn5V8dNpaW51deBHrxYXAc87Xpc6teMf40GjKFGEL7UbJvDFyyLTmpD&s=10",
      "iframeHtml": "<iframe src=\"./games/1v1-lol.html\" title=\"1v1.lol\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/1v1-lol.html",
        "title": "1v1.lol",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "2048",
      "title": "2048",
      "category": "Puzzle",
      "players": "1 Player",
      "difficulty": "Classic Puzzle",
      "featured": false,
      "imageFit": "contain",
      "description": "Slide numbered tiles across the 4x4 grid to combine matching values and reach the iconic 2048 tile.",
      "tip": "Keep your highest tile anchored in one corner and avoid swiping in the opposite direction.",
      "note": "Routes play2048.co through the proxy with a now.gg 2048 Legend backup. Automatically uses Live Viewport on static hosts.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fplay2048.co%2F",
      "controls": [
        {
          "key": "Arrow Keys / WASD",
          "action": "Slide Tiles"
        },
        {
          "key": "Swipe",
          "action": "Mobile Slide"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQXP9IUp4MoMoh02z8QDE8w-8XVwhy_Fc1peBIw2Au6AA&s=10",
      "iframeHtml": "<iframe src=\"./games/2048.html\" title=\"2048\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/2048.html",
        "title": "2048",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "8-ball-billiards-classic",
      "title": "8 Ball Billiards Classic",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Line up bank shots, clear solids or stripes, and sink the 8-ball solo or against a friend in 8 Ball Billiards Classic via now.gg.",
      "tip": "Pull the cue stick back gently for soft positional leaves around the table.",
      "note": "Launches 8 Ball Billiards Classic via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Ffamobi%2F51529%2F8-ball-billiards-classic.html",
      "controls": [
        {
          "key": "Mouse",
          "action": "Aim Cue"
        },
        {
          "key": "Click & Drag",
          "action": "Pull & Shoot"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub513.app51529/icon/8-ball-billiards-classic.png",
      "iframeHtml": "<iframe src=\"./games/8-ball-billiards-classic.html\" title=\"8 Ball Billiards Classic\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/8-ball-billiards-classic.html",
        "title": "8 Ball Billiards Classic",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "99-nights-in-forest",
      "title": "99 Nights in Forest",
      "category": "Horror",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "cover",
      "description": "Gather timber, keep your campfire burning bright, scavenge supplies by day, and defend yourself against lurking forest threats across 99 perilous nights.",
      "tip": "Click inside the woods to capture mouse look. Move with WASD, sprint with Shift, jump with Space, chop or attack with Left Click, and interact or pick up loot with E / F.",
      "note": "Downloads segmented Unity WebGL files directly inside the launcher. Wait a few seconds during initial load.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Mouse",
          "action": "Look around"
        },
        {
          "key": "Left Click",
          "action": "Chop / Attack / Use Item"
        },
        {
          "key": "E / F",
          "action": "Interact & Pick Up"
        },
        {
          "key": "Shift",
          "action": "Sprint"
        },
        {
          "key": "Space",
          "action": "Jump"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsWy3aqBjY-eYLd8_fQvgsWDYSRNE4bHnzKb7TYf11zjK26EcE8IiozHw&s=10",
      "iframeHtml": "<iframe src=\"./games/99-nights-in-forest.html\" title=\"99 Nights in Forest\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/99-nights-in-forest.html",
        "title": "99 Nights in Forest",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "among-us",
      "title": "Among Us",
      "category": "Strategy",
      "players": "Online / Local",
      "difficulty": "Stealth",
      "featured": false,
      "imageFit": "contain",
      "description": "Complete ship tasks with your crewmates—or covertly sabotage systems and eliminate targets as the Impostor without getting caught.",
      "tip": "Use WASD or Arrow keys to move around the Skeld, interact with tasks or vents using Space / E, and use Q to kill or sabotage.",
      "note": "If the primary source is blocked, a backup switches in automatically.",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move character"
        },
        {
          "key": "Space / E",
          "action": "Use / Report / Vent"
        },
        {
          "key": "Q",
          "action": "Kill / Sabotage"
        },
        {
          "key": "Mouse Click",
          "action": "Complete tasks & vote"
        }
      ],
      "thumbnail": "https://static.wikia.nocookie.net/among-us-wiki/images/8/84/Among_Us.png/revision/latest/thumbnail/width/360/height/450?cb=20240408020746",
      "iframeHtml": "<iframe src=\"./games/among-us.html\" title=\"Among Us\" allow=\"fullscreen; autoplay; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/among-us.html",
        "title": "Among Us",
        "allow": "fullscreen; autoplay; encrypted-media"
      }
    },
    {
      "id": "arknights",
      "title": "Arknights",
      "category": "Strategy",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Deploy tactical operators, hold chokepoints, and adapt to enemy waves in Arknights via now.gg with CloudMoon backup.",
      "tip": "Drag operators onto tiles and pick their facing direction before confirming deployment.",
      "note": "Launches Arknights via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fyostar-limited%2F2211%2Farknights.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Deploy & Activate Skills"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.YoStarEN.Arknights/icon/arknights.png",
      "iframeHtml": "<iframe src=\"./games/arknights.html\" title=\"Arknights\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/arknights.html",
        "title": "Arknights",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "avatar-world",
      "title": "Avatar World",
      "category": "Sandbox",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Customize avatars, decorate houses, and explore bustling neighborhoods in Avatar World via now.gg with CloudMoon backup.",
      "tip": "Tap characters and props to trigger animations, outfits, and room interactions.",
      "note": "Launches Avatar World via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fpazu-games%2F2767%2Favatar-world-city-life.html",
      "controls": [
        {
          "key": "Mouse / Drag",
          "action": "Move Items & Characters"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.pazugames.avatarworld/icon/avatar-world-city-life.png",
      "iframeHtml": "<iframe src=\"./games/avatar-world.html\" title=\"Avatar World\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/avatar-world.html",
        "title": "Avatar World",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "backrooms",
      "title": "Backrooms",
      "category": "Horror",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "cover",
      "description": "No-clip into an endless labyrinth of damp yellow corridors, humming fluorescent lights, and lurking entities waiting around every corner.",
      "tip": "Click inside the hallway to lock mouse look. Move with WASD, hold Shift to sprint carefully, and track turns so you never lose your bearings.",
      "note": "Initial Unity WebGL load can take a few moments. Use Fullscreen or Open in New Tab for clean pointer lock.",
      "externalUrl": "./games/backrooms-embed.html",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Shift",
          "action": "Sprint"
        },
        {
          "key": "Mouse",
          "action": "Look around"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJdsc-uZNDumnqB8kuyQA77nQI3ihSlSUiHNbdMmvHHYEQ-YFXGoF60kA&s=10",
      "iframeHtml": "<iframe src=\"./games/backrooms.html\" title=\"Backrooms\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/backrooms.html",
        "title": "Backrooms",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "bad-time",
      "title": "Bad Time",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Challenging",
      "featured": false,
      "imageFit": "contain",
      "description": "Face off against Sans in this intense bullet-hell boss battle simulator. Dodge relentless bone waves, blue gravity slams, and gaster blasters across every phase.",
      "tip": "Click inside the arena once loaded to capture Arrow Keys, then confirm menu picks with Z or Enter and hold X to slow your soul movement.",
      "note": "Runs cleanly inside the HTML5 canvas stage with no external downloads required.",
      "controls": [
        {
          "key": "Arrow Keys",
          "action": "Move Soul & Dodge"
        },
        {
          "key": "Z / Enter",
          "action": "Confirm / Attack"
        },
        {
          "key": "X / Shift",
          "action": "Cancel / Slow Move"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/sZ-yJhGPw8_Sg1_ITp8B-b-z4w971n1IZ5CMBrAAu7wXUfghYvs0SlzKvT-X-yxDuJJ_Pcca19OH40eZ4JDhVA",
      "iframeHtml": "<iframe src=\"./games/bad-time.html\" title=\"Bad Time\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/bad-time.html",
        "title": "Bad Time",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "baldis-basics",
      "title": "Baldi's Basics",
      "category": "Horror",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "contain",
      "description": "Explore Baldi's weird schoolhouse, solve tricky math notebooks, manage your stamina, and escape all four exits before Baldi catches up.",
      "tip": "Click inside the stage to capture mouse look. Use WASD to walk, Shift to sprint, Space to glance behind you, and Right Click for items.",
      "note": "Initial Unity WebGL load can take a few moments. If the primary source is blocked, a backup switches in automatically.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Shift",
          "action": "Sprint"
        },
        {
          "key": "Space",
          "action": "Look behind"
        },
        {
          "key": "Left / Right Click",
          "action": "Pick up & use items"
        }
      ],
      "thumbnail": "https://upload.wikimedia.org/wikipedia/en/1/13/Baldis_Basics_in_Education_and_Learining_cover_art.webp?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
      "iframeHtml": "<iframe src=\"./games/baldis-basics.html\" title=\"Baldi's Basics\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/baldis-basics.html",
        "title": "Baldi's Basics",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "bank-robbery-2",
      "title": "Bank Robbery 2",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Competitive",
      "featured": false,
      "imageFit": "cover",
      "description": "High-stakes first-person bank heist shooter. Drill armored vaults, grab cash bags, and hold off waves of SWAT teams while making your escape.",
      "tip": "Click inside the stage to capture mouse look. Use WASD to move, Left Click to shoot, Right Click to aim, E to drill/grab loot, and 1–5 to swap weapons.",
      "note": "Downloads segmented Unity WebGL files (~36 MB) inside the launcher; wait a few seconds during initial load.",
      "externalUrl": "./games/bank-robbery-2-embed.html",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Left / Right Click",
          "action": "Fire & Aim"
        },
        {
          "key": "E",
          "action": "Interact & Drill Vault"
        },
        {
          "key": "1 - 5 / R",
          "action": "Swap Weapons & Reload"
        }
      ],
      "thumbnail": "https://imgs.crazygames.com/bank-robbery-2/20221226200359/bank-robbery-2-cover?metadata=none&quality=100&width=1200&height=630&fit=crop",
      "iframeHtml": "<iframe src=\"./games/bank-robbery-2.html\" title=\"Bank Robbery 2\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/bank-robbery-2.html",
        "title": "Bank Robbery 2",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "basket-bros-27",
      "title": "Basket Bros 27",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Fast-paced arcade 1v1 basketball with high-flying dunks, updated rosters, unlockable ballers, and chaotic local 2-player or tournament matchups.",
      "tip": "In 1P mode, move and jump with W A S D or Arrow Keys and shoot/steal with Space, G, X, or L. In 2P mode, P1 uses W A S D + G and P2 uses Arrows + L.",
      "note": "Runs cleanly inside the browser frame via the standalone CDN build. Click inside the court once loaded to capture keyboard input.",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move & Jump (1P)"
        },
        {
          "key": "Space / G / X / L",
          "action": "Shoot, Dunk & Steal (1P)"
        },
        {
          "key": "W A S D + G",
          "action": "Player 1 Controls (2P)"
        },
        {
          "key": "Arrows + L",
          "action": "Player 2 Controls (2P)"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTbIKJ-aC9ZFyYIoeK8cyiqqxAigrU8QpsLijj6x4QLcQ&s",
      "iframeHtml": "<iframe src=\"./games/basket-bros-27.html\" title=\"Basket Bros 27\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/basket-bros-27.html",
        "title": "Basket Bros 27",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "basket-random",
      "title": "Basket Random",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Arcade",
      "featured": true,
      "imageFit": "cover",
      "description": "Wild ragdoll physics basketball across changing courts, balls, and players. Score five baskets first to take the match solo or against a friend.",
      "tip": "Click inside the game once it opens to focus keyboard controls. Player 1 uses W and Player 2 uses Up Arrow.",
      "note": "If the primary source is slow on your network, If the primary source is blocked, a backup switches in automatically.",
      "controls": [
        {
          "key": "W",
          "action": "Player 1 jump & shoot"
        },
        {
          "key": "Up Arrow",
          "action": "Player 2 jump & shoot"
        },
        {
          "key": "Click / Tap",
          "action": "Single-button action"
        }
      ],
      "thumbnail": "https://imgs.crazygames.com/basket-random_16x9/20240617090207/basket-random_16x9-cover?metadata=none&quality=100&width=1200&height=630&fit=crop",
      "iframeHtml": "<iframe src=\"./games/basket-random.html\" title=\"Basket Random\" allow=\"fullscreen; autoplay; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/basket-random.html",
        "title": "Basket Random",
        "allow": "fullscreen; autoplay; encrypted-media"
      }
    },
    {
      "id": "basketball-legends",
      "title": "Basketball Legends",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Classic Flash edition of Basketball Legends. Throw down mega dunks, steal the rock, unleash supershots, and battle solo or in 2-player tournaments.",
      "tip": "Solo: W A S D or Arrows to move/jump/block, X or L to shoot/steal, and Z or K for supershot. 2P: P1 uses W A S D + B / V and P2 uses Arrows + L / K.",
      "note": "This is the classic Flash edition powered by Ruffle (rather than the HTML5 2020 edition).",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move, Jump & Block (1P)"
        },
        {
          "key": "X / L",
          "action": "Shoot & Steal (1P)"
        },
        {
          "key": "Z / K",
          "action": "Supershot (1P)"
        },
        {
          "key": "W A S D + B / V",
          "action": "Player 1 Controls (2P)"
        },
        {
          "key": "Arrows + L / K",
          "action": "Player 2 Controls (2P)"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ1DLCVqiqovgRFDBL7kf1mNHG4B4gq5_00Vvmu2tkPhr3njFCpPBemDDl2&s=10",
      "iframeHtml": "<iframe src=\"./games/basketball-legends.html\" title=\"Basketball Legends\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/basketball-legends.html",
        "title": "Basketball Legends",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "basketball-stars",
      "title": "Basketball Stars",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Head onto the hardwood for 1v1 and 2v2 arcade basketball action! Pull off alley-oops, blocks, quick dashes, and unstoppable supershots.",
      "tip": "Solo: W A S D or Arrows to move (double-tap left/right to dash), X / L to shoot or steal, and Z / K for supershot. 2P: P1 uses W A S D + B / V and P2 uses Arrows + L / K.",
      "note": "HTML5 assets load directly inside the launcher. Click inside the court once loaded to capture keyboard input.",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move, Jump & Block (1P)"
        },
        {
          "key": "Double-Tap Left / Right",
          "action": "Dash"
        },
        {
          "key": "X / L",
          "action": "Shoot & Steal (1P)"
        },
        {
          "key": "Z / K",
          "action": "Supershot (1P)"
        },
        {
          "key": "W A S D + B / V",
          "action": "Player 1 Controls (2P)"
        },
        {
          "key": "Arrows + L / K",
          "action": "Player 2 Controls (2P)"
        }
      ],
      "thumbnail": "https://imgs.crazygames.com/games/basketball-stars-2019/cover-1583231506155.png?metadata=none&quality=100&width=1200&height=630&fit=crop",
      "iframeHtml": "<iframe src=\"./games/basketball-stars.html\" title=\"Basketball Stars\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/basketball-stars.html",
        "title": "Basketball Stars",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "blockman-go",
      "title": "Blockman GO",
      "category": "Multiplayer",
      "players": "Multiplayer",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Jump into Bed Wars, Sky Block, Jailbreak, and custom blocky worlds with friends in Blockman GO via now.gg.",
      "tip": "Use fullscreen mode for smoother WASD movement and quick hotbar switching.",
      "note": "Launches Blockman GO via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fblockman-go-studio%2F8913%2Fblockman-go.html",
      "controls": [
        {
          "key": "WASD",
          "action": "Move"
        },
        {
          "key": "Mouse / Space",
          "action": "Action & Jump"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.sandboxol.blockymods/icon/blockman-go.png",
      "iframeHtml": "<iframe src=\"./games/blockman-go.html\" title=\"Blockman GO\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/blockman-go.html",
        "title": "Blockman GO",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "bloons-td-4",
      "title": "Bloons TD 4",
      "category": "Strategy",
      "players": "1 Player",
      "difficulty": "Tower Defense",
      "featured": false,
      "imageFit": "contain",
      "description": "Defend classic tracks with dart monkeys, tack shooters, boomerang throwers, and super monkeys across escalating waves of bloons.",
      "tip": "Place tack shooters inside tight loops and save up for banana farms early to afford late-game super monkeys.",
      "note": "Launches classic Bloons TD 4 via CrazyGames proxy with automatic Bloons TD Battles 2 fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fwww.crazygames.com%2Fgame%2Fbloons-tower-defense-4",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Place & Upgrade Towers"
        },
        {
          "key": "Space",
          "action": "Start Next Wave"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQHXcPvh8mOBqloaqTmUL7SHhkkLhQ-JozgSSI8WKpzGA&s=10",
      "iframeHtml": "<iframe src=\"./games/bloons-td-4.html\" title=\"Bloons TD 4\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/bloons-td-4.html",
        "title": "Bloons TD 4",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "bloons-td-6",
      "title": "Bloons TD Battles 2",
      "category": "Strategy",
      "players": "1-2 Players",
      "difficulty": "Tower Defense",
      "featured": false,
      "imageFit": "contain",
      "description": "Go head-to-head in real-time tower defense arenas, build upgraded monkey defenses, and send bloon rushes to overwhelm your opponent.",
      "tip": "Balance eco bloon sends with early camo and lead defense so you stay ahead in cash without leaking lives.",
      "note": "Launches Bloons TD Battles 2 via now.gg proxy with automatic Bloons TD 4 fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fninja-kiwi%2F1403%2Fbloons-td-battles-2.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Place & Upgrade Towers"
        },
        {
          "key": "Space",
          "action": "Send Next Round"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/3ahFD2gy5v5MjJO0G2DaWxxs_g_T4UPSv4fltB-IVX7R6Mg2CsN6RSjJ5MV_G3cLuTnP5h3kA_g_oohVz8Lgpd0",
      "iframeHtml": "<iframe src=\"./games/bloons-td-6.html\" title=\"Bloons TD Battles 2\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/bloons-td-6.html",
        "title": "Bloons TD Battles 2",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "bowmasters",
      "title": "Bowmasters",
      "category": "Action",
      "players": "1-2 Players",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Drag, dial in your arc, and trade trick shots across quirky characters and weapons in Bowmasters via now.gg.",
      "tip": "Watch the distance marker and previous shot angle to nail back-to-back headshots.",
      "note": "Launches Bowmasters via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fplaygendary-limited%2F5391%2Fbowmasters.html",
      "controls": [
        {
          "key": "Mouse Drag",
          "action": "Aim Angle & Power"
        },
        {
          "key": "Release",
          "action": "Fire Shot"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.playgendary.bowmasters/icon/bowmasters.png",
      "iframeHtml": "<iframe src=\"./games/bowmasters.html\" title=\"Bowmasters\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/bowmasters.html",
        "title": "Bowmasters",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "boxing-random",
      "title": "Boxing Random",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Wild ragdoll physics boxing with unpredictable arenas, long-arm strikes, and shifting rules. Land clean hits to reach five points first solo or with a friend.",
      "tip": "Click inside the ring once it opens to focus keyboard controls. Player 1 uses W and Player 2 uses Up Arrow.",
      "note": "If the primary source is slow on your network, If the primary source is blocked, a backup switches in automatically.",
      "controls": [
        {
          "key": "W",
          "action": "Player 1 punch & jump"
        },
        {
          "key": "Up Arrow",
          "action": "Player 2 punch & jump"
        },
        {
          "key": "Click / Tap",
          "action": "Single-button action"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFRbsXpQyJH2t-V9kMSGvcQ4k3nR5yt9JGST-6fmNBlkTdkqp2D72WLFA&s=10",
      "iframeHtml": "<iframe src=\"./games/boxing-random.html\" title=\"Boxing Random\" allow=\"fullscreen; autoplay; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/boxing-random.html",
        "title": "Boxing Random",
        "allow": "fullscreen; autoplay; encrypted-media"
      }
    },
    {
      "id": "brawl-guys",
      "title": "Brawl Guys",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Fast-paced top-down arena combat! Pick your brawler, dodge incoming shots, charge your super attack, and outlast rival squads in the showdown zone.",
      "tip": "Move with W A S D or Arrow Keys, aim with your Mouse, fire with Left Click, and unleash your special or super ability with Space or Right Click.",
      "note": "Click inside the arena once loaded to capture input. Backups switch automatically if blocked.",
      "externalUrl": "https://script.google.com/macros/s/AKfycby2-8wV6Z0j1rs8FEOpgLh45K2Psh7qsbQX9PFQqvuVhkiIxgbYZCQbnYTQvb6KyiGG/exec",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move Brawler"
        },
        {
          "key": "Mouse / Left Click",
          "action": "Aim & Fire"
        },
        {
          "key": "Space / Right Click",
          "action": "Super / Special Ability"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTaiI6k6VTl4f8ZaEta3oo9jEfpoS2I56btfCOKTAa5Dxrq6HVkLvrDHNA&s=10",
      "iframeHtml": "<iframe src=\"./games/brawl-guys.html\" title=\"Brawl Guys\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/brawl-guys.html",
        "title": "Brawl Guys",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "brawl-stars",
      "title": "Brawl Stars",
      "category": "Action",
      "players": "Multiplayer",
      "difficulty": "3v3 Arena",
      "featured": false,
      "imageFit": "contain",
      "description": "Jump into fast 3v3 Gem Grab, Brawl Ball, and Showdown arenas using Supercell brawlers streamed through the CloudMoon proxy.",
      "tip": "Use bushes for ambushes and save your Super attack to knock back gem carriers or break cover.",
      "note": "Streams through the CloudMoon cloud proxy. On static hosts, buttons route into Live Viewport automatically.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fweb.cloudmoonapp.com%2Fgame%2Fcom.supercell.brawlstars%2F",
      "controls": [
        {
          "key": "WASD / Joystick",
          "action": "Move Brawler"
        },
        {
          "key": "Mouse / Tap",
          "action": "Aim, Shoot & Super"
        }
      ],
      "thumbnail": "https://i.scdn.co/image/ab6761610000e5ebf7b952107c126c561c52171e",
      "iframeHtml": "<iframe src=\"./games/brawl-stars.html\" title=\"Brawl Stars\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/brawl-stars.html",
        "title": "Brawl Stars",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "call-of-battle",
      "title": "Call of Battle",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Competitive",
      "featured": false,
      "imageFit": "contain",
      "description": "Fast-paced tactical shooter action right in your browser. Sprint between cover, aim down sights, outgun enemy squads, and dominate every match.",
      "tip": "Click inside the arena once it loads to focus keyboard and mouse aiming. Move with WASD, fire with Left Click, reload with R, and sprint with Shift.",
      "note": "Runs via embedded frame. Use Fullscreen for full-viewport mobile play, or Open in New Tab if your network restricts the embed.",
      "externalUrl": "https://638014678-atari-embeds.googleusercontent.com/embeds/ce54a24f4a92db1444480df30308e955/inner-frame-minified.html?jsh=m%3B%2F_%2Fscs%2Fabc-static%2F_%2Fjs%2Fk%3Dgapi.lb.en.smUXTMp7CeY.O%2Fd%3D1%2Frs%3DAHpOoo_-UMASGI-dbLvJPxfO6N46l3l46A%2Fm%3D__features__",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Mouse / Left Click",
          "action": "Aim & Shoot"
        },
        {
          "key": "R",
          "action": "Reload"
        },
        {
          "key": "Shift / Space",
          "action": "Sprint & Jump"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS8tlmm3x30UqNZ4lzNI44BXGjXeC0c5lox_2473VmzXRT3fYMx90zeimPg&s=10",
      "iframeHtml": "<iframe src=\"./games/call-of-battle.html\" title=\"Call of Battle\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/call-of-battle.html",
        "title": "Call of Battle",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "car-driving",
      "title": "Car Driving",
      "category": "Racing",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Free-roam 3D car driving simulator. Cruise through city streets, launch off stunt ramps, drift corners, and switch vehicles in your browser.",
      "tip": "Click inside the stage to focus controls, drive with W A S D or Arrow Keys, pull the handbrake with Space, and cycle camera angles with C.",
      "note": "Initial Unity WebGL build can take a few seconds. If the primary source is blocked, a backup switches in automatically.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbzQlpr1tIkhRPz587329iVg2MEKG1JuFGIsqoiaxezladgDxbYHMpwNiIUTn_5T16w6/exec",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Drive & Steer"
        },
        {
          "key": "Space",
          "action": "Handbrake / Drift"
        },
        {
          "key": "C",
          "action": "Change Camera"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9YoBEPkncPfR8aGT5Ut8UkALF1M-jvENgr7JUp3sHkM-z020b5mFv4ylP&s=10",
      "iframeHtml": "<iframe src=\"./games/car-driving.html\" title=\"Car Driving\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/car-driving.html",
        "title": "Car Driving",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "car-parking-multiplayer",
      "title": "Car Parking Multiplayer",
      "category": "Racing",
      "players": "Multiplayer",
      "difficulty": "CloudMoon Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Free-roam open cities, customize rides, race friends, and master parking challenges in Car Parking Multiplayer via CloudMoon.",
      "tip": "Switch to Fullscreen for the cleanest steering wheel, pedal, and camera controls.",
      "note": "now.gg redirected this title to Aptoide, so this launcher uses verified CloudMoon streaming.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fweb.cloudmoonapp.com%2Fgame%2Fcom.olzhas.carparking.multyplayer%2F",
      "controls": [
        {
          "key": "WASD / Arrows",
          "action": "Drive & Steer"
        },
        {
          "key": "Mouse / Tap",
          "action": "Gears & Camera"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/V0ZbjwNZPHG7uPaLmKF7Jpj3PpffKj6-jn1T_Ro0xRgR37xX8ylGxjajBWOzb_DoGq4Ik4Or2U0WG-W2OWNwhA=s0-br30",
      "iframeHtml": "<iframe src=\"./games/car-parking-multiplayer.html\" title=\"Car Parking Multiplayer\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/car-parking-multiplayer.html",
        "title": "Car Parking Multiplayer",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "chatgpt",
      "title": "ChatGPT",
      "category": "Social",
      "players": "AI App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Chat, brainstorm ideas, summarize text, and ask questions using OpenAI ChatGPT through now.gg cloud streaming with CloudMoon as a backup.",
      "tip": "Click inside the cloud screen once loaded to focus keyboard typing. If now.gg is unavailable, CloudMoon loads automatically.",
      "note": "Launches ChatGPT via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fopenai%2F8750%2Fchatgpt.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Select Chats & Menus"
        },
        {
          "key": "Keyboard",
          "action": "Type Prompts"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/8750/icon/chatgpt.png",
      "iframeHtml": "<iframe src=\"./games/chatgpt.html\" title=\"ChatGPT\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/chatgpt.html",
        "title": "ChatGPT",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; pointer-lock; gamepad"
      }
    },
    {
      "id": "chess",
      "title": "Chess",
      "category": "Strategy",
      "players": "1-2 Players",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Play timeless chess matches against smart AI or pass-and-play with a friend right inside your browser via now.gg.",
      "tip": "Control the center early with pawns and knights, and castle before opening files.",
      "note": "Launches Chess via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Finternal-h5%2F52186%2Fchess.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Move Pieces"
        }
      ],
      "thumbnail": "https://cdn.now.gg/now-gg-store/501/com.nowgg.h5.pub501.app52186/52186/assets/en-US/1785961784/ChatGPT_Image_Aug_6,_2026,_01_58_40_AM.png",
      "iframeHtml": "<iframe src=\"./games/chess.html\" title=\"Chess\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/chess.html",
        "title": "Chess",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "clash-of-clans",
      "title": "Clash of Clans",
      "category": "Strategy",
      "players": "Multiplayer",
      "difficulty": "Base Builder",
      "featured": false,
      "imageFit": "contain",
      "description": "Build your village, train armies of barbarians and dragons, join a clan, and raid rival bases online via cloud proxy.",
      "tip": "Upgrade collectors and storages early and protect your Town Hall behind layered walls.",
      "note": "Streams Clash of Clans through the CloudMoon cloud proxy. On static hosts, buttons route into Live Viewport automatically.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fweb.cloudmoonapp.com%2Fgame%2Fcom.supercell.clashofclans%2F",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Build, Train & Deploy Troops"
        },
        {
          "key": "Scroll / Pinch",
          "action": "Zoom Village"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQAnOoJPcgoZo5WViZf48gxl_JXdM6429UQdni_ggFn1w&s=10",
      "iframeHtml": "<iframe src=\"./games/clash-of-clans.html\" title=\"Clash of Clans\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/clash-of-clans.html",
        "title": "Clash of Clans",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "clash-royale",
      "title": "Clash Royale",
      "category": "Strategy",
      "players": "1-2 Players",
      "difficulty": "Competitive",
      "featured": false,
      "imageFit": "contain",
      "description": "Deploy troops, cast spells, and destroy rival towers in fast-paced real-time card battle arena matches right in your browser.",
      "tip": "Click cards along your hand at the bottom to select them, then click your side of the bridge to deploy troops when your elixir refills.",
      "note": "Runs cleanly inside the HTML5 canvas stage; click the start prompt once the splash screen appears.",
      "controls": [
        {
          "key": "Mouse Click",
          "action": "Select Card & Deploy Troops"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRuiw1mxvAWc5rd9evTy5PoL9B3yLtuC0vLvoP-2Okb0BAhdxn1lYQ17k8&s=10",
      "iframeHtml": "<iframe src=\"./games/clash-royale.html\" title=\"Clash Royale\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/clash-royale.html",
        "title": "Clash Royale",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "claude",
      "title": "Claude",
      "category": "Social",
      "players": "AI App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Write, analyze documents, code, and brainstorm with Anthropic Claude through now.gg cloud streaming.",
      "tip": "Click inside the app screen to enable typing and clipboard shortcuts. Use Open in Proxy Browser if a popup login window needs room.",
      "note": "Launches Claude by Anthropic via now.gg proxy with direct web proxy fallback.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fanthropicpbc%2F11295%2Fclaude-by-anthropic.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Select Chats & Tools"
        },
        {
          "key": "Keyboard",
          "action": "Type Prompts"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/11295/icon/claude-by-anthropic.png",
      "iframeHtml": "<iframe src=\"./games/claude.html\" title=\"Claude\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/claude.html",
        "title": "Claude",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; pointer-lock; gamepad"
      }
    },
    {
      "id": "cluster-rush",
      "title": "Cluster Rush",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Challenging",
      "featured": false,
      "imageFit": "cover",
      "description": "First-person parkour stunt runner where you leap, mantle, and sprint across convoys of speeding semi-trucks hurtling through chaotic hazard courses.",
      "tip": "Click inside the highway stage to lock mouse look. Move with W A S D or Arrows, jump with Space, and hold Space against a truck side to climb up.",
      "note": "Initial Unity WebGL asset download takes a few seconds. Use Fullscreen for dedicated pointer lock.",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move & Steer Mid-Air"
        },
        {
          "key": "Space",
          "action": "Jump & Climb Truck Sides"
        },
        {
          "key": "Mouse",
          "action": "Look around"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRtKkEjdKeYjUU4lctW3iZ3svvRJK9040Lmsf0AOzyS0uxIHr5DxryHRYt6&s=10",
      "iframeHtml": "<iframe src=\"./games/cluster-rush.html\" title=\"Cluster Rush\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/cluster-rush.html",
        "title": "Cluster Rush",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "cookie-clicker",
      "title": "Cookie Clicker",
      "category": "Idle",
      "players": "1 Player",
      "difficulty": "Idle Classic",
      "featured": false,
      "imageFit": "contain",
      "description": "Bake billions of cookies by clicking the giant cookie, buying grandmas and factories, and chasing golden cookies.",
      "tip": "Watch for shimmering Golden Cookies on screen for massive short-term production multipliers.",
      "note": "Routes Cookie Clicker through our proxy with automatic Coolmath fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fwww.crazygames.com%2Fgame%2Fcookie-clicker",
      "controls": [
        {
          "key": "Click / Tap",
          "action": "Bake Cookies & Buy Upgrades"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/UuIl7UOtKmAjXGHX7qX_XvEIfE9K85u92a0f0Bf7hxKMpRmLFV6EdOEA_0MrMpToPpzLGaGP9p4neHwhFqts",
      "iframeHtml": "<iframe src=\"./games/cookie-clicker.html\" title=\"Cookie Clicker\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/cookie-clicker.html",
        "title": "Cookie Clicker",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "cs",
      "title": "CS",
      "category": "Action",
      "players": "Multiplayer",
      "difficulty": "Competitive",
      "featured": false,
      "imageFit": "cover",
      "description": "Classic browser Counter-Strike 1.6 tactical FPS powered by WebAssembly. Join bomb-defusal and hostage arenas across iconic maps.",
      "tip": "Click inside the stage to capture mouse look. Use WASD to move, Ctrl to crouch, R to reload, and 1–5 or Q to switch weapons.",
      "note": "Initial map and engine download can take a few moments on first boot. Use Fullscreen for dedicated pointer lock.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Mouse / Left Click",
          "action": "Aim & Fire"
        },
        {
          "key": "R / 1–5",
          "action": "Reload & Swap Weapons"
        },
        {
          "key": "Space / Ctrl",
          "action": "Jump & Crouch"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZ7tejX0jNdtv2dcqO_eRvN3eUOaBvsZwxN8EvLhHQ7A&s=10",
      "iframeHtml": "<iframe src=\"./games/cs.html\" title=\"CS\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/cs.html",
        "title": "CS",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "delivery-mystery",
      "title": "Delivery Mystery",
      "category": "Horror",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "cover",
      "description": "Atmospheric first-person horror mystery where a late-night package delivery turns eerie. Explore dark rooms by flashlight and survive the night shift.",
      "tip": "Click inside the stage to lock mouse look. Move with W A S D, sprint with Shift, jump with Space, and interact with doors or packages using E / Left Click.",
      "note": "Downloads segmented Unity WebGL files directly inside the launcher. Wait a few seconds during initial load.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Mouse",
          "action": "Look around"
        },
        {
          "key": "E / Left Click",
          "action": "Interact & Pick Up"
        },
        {
          "key": "Shift",
          "action": "Sprint"
        },
        {
          "key": "Space",
          "action": "Jump"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCVEqQQnwEwmnX-JpYstq0UtoC6Vp0gLuWLVT5Ft4BLfHAOpY2LluGrQ0i&s=10",
      "iframeHtml": "<iframe src=\"./games/delivery-mystery.html\" title=\"Delivery Mystery\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/delivery-mystery.html",
        "title": "Delivery Mystery",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "discord",
      "title": "Discord",
      "category": "Social",
      "players": "Social App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Chat, join servers, message friends, and hang out in voice channels through now.gg cloud streaming with automatic CloudMoon fallback if blocked.",
      "tip": "Click inside the cloud screen once loaded to focus keyboard typing. If now.gg is unavailable, CloudMoon loads automatically.",
      "note": "Launches Discord via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fdiscord-inc-%2F1430%2Fdiscord-talk-chat-hang-out.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Browse Servers & Chats"
        },
        {
          "key": "Keyboard",
          "action": "Type Messages"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/w2DdjDHGSj3DQElQQM0_J3PsNsALS-WD3CBeH0aXOYceR-F3aT02gFonhoFzz-Tc9ec8Dx9cLqh48-tzIFcP=w240-h480-rw",
      "iframeHtml": "<iframe src=\"./games/discord.html\" title=\"Discord\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/discord.html",
        "title": "Discord",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "drift-boss",
      "title": "Drift Boss",
      "category": "Racing",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Endless one-button sky-track drifting! Hold to slide right through tight 90-degree corners, release to straighten out, and unlock tougher cars with collected coins.",
      "tip": "Hold Left Click or Spacebar to drift right around sharp corners and release cleanly to keep from sliding off the edge.",
      "note": "Lightweight HTML5 canvas game that loads quickly inside the browser stage and saves your coins locally.",
      "controls": [
        {
          "key": "Space / Left Click",
          "action": "Hold to Drift Right"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTMW_L-ZhbnvWj1lwNrWeAGDaK0rG0lCw52zSIsTfTmWNZ9oOVhXvQ_oJRA&s=10",
      "iframeHtml": "<iframe src=\"./games/drift-boss.html\" title=\"Drift Boss\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/drift-boss.html",
        "title": "Drift Boss",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "drift-hunters",
      "title": "Drift Hunters",
      "category": "Racing",
      "players": "Single Player",
      "difficulty": "Web Proxy",
      "featured": false,
      "imageFit": "cover",
      "description": "Tune iconic drift cars, adjust turbo and camber, and link long smoke-filled combos in Drift Hunters.",
      "tip": "Tap Spacebar for handbrake entries and upgrade gear ratios in the Tuning menu to hold smoother drifts.",
      "note": "now.gg redirected this title to its homepage, so this launcher uses CrazyGames via proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fwww.crazygames.com%2Fgame%2Fdrift-hunters",
      "controls": [
        {
          "key": "WASD / Arrows",
          "action": "Drive & Drift"
        },
        {
          "key": "Space",
          "action": "Handbrake"
        },
        {
          "key": "Shift / Ctrl",
          "action": "Shift Gears"
        }
      ],
      "thumbnail": "https://imgs.crazygames.com/games/drift-hunters/cover-1656950639575.png?metadata=none&quality=100&width=1200&height=630&fit=crop",
      "iframeHtml": "<iframe src=\"./games/drift-hunters.html\" title=\"Drift Hunters\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/drift-hunters.html",
        "title": "Drift Hunters",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "drive-mad",
      "title": "Drive Mad",
      "category": "Racing",
      "players": "1 Player",
      "difficulty": "Physics Driving",
      "featured": false,
      "imageFit": "contain",
      "description": "Keep your oversized monster truck upright across collapsing bridges, ramps, and wild physics obstacles across 100 levels.",
      "tip": "Ease off the gas over steep hills and tap reverse mid-air to prevent flipping onto your roof.",
      "note": "Launches the official Fancade Drive Mad build through the proxy with automatic Poki fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fplay.fancade.com%2F5F084A0BCE06B710",
      "controls": [
        {
          "key": "D / Right Arrow",
          "action": "Accelerate"
        },
        {
          "key": "A / Left Arrow",
          "action": "Brake / Reverse"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR58JvSPW7Ux11re6zrQf9aD3HjROxRTAx13fkH_WLFyzn2C9rxO7qIOQw&s=10",
      "iframeHtml": "<iframe src=\"./games/drive-mad.html\" title=\"Drive Mad\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/drive-mad.html",
        "title": "Drive Mad",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "ea-sports-fc-mobile",
      "title": "EA Sports FC Mobile",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Build your Ultimate Team, compete in live leagues, and score clutch goals in EA Sports FC Mobile via now.gg with CloudMoon backup.",
      "tip": "Use keyboard/mouse bindings or on-screen virtual buttons inside the cloud player.",
      "note": "Launches EA Sports FC Mobile via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Felectronic-arts%2F1353%2Fea-sports-fc-mobile-24-soccer.html",
      "controls": [
        {
          "key": "WASD / Drag",
          "action": "Dribble & Move"
        },
        {
          "key": "Click / Keys",
          "action": "Pass, Sprint & Shoot"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.ea.gp.fifamobile/icon/ea-sports-fc-mobile-24-soccer.png",
      "iframeHtml": "<iframe src=\"./games/ea-sports-fc-mobile.html\" title=\"EA Sports FC Mobile\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/ea-sports-fc-mobile.html",
        "title": "EA Sports FC Mobile",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "eaglercraft-1-5-2",
      "title": "Eaglercraft 1.5.2",
      "category": "Arcade",
      "players": "Multiplayer",
      "difficulty": "Open World",
      "featured": false,
      "imageFit": "contain",
      "description": "Play classic Minecraft 1.5.2 right inside your browser. Build creative structures, survive the night in singleplayer worlds, or join multiplayer servers.",
      "tip": "Click inside the world to lock mouse look. Walk with WASD, jump with Space, open inventory with E, Left Click to mine, and Right Click to place blocks.",
      "note": "Singleplayer worlds save inside your browser storage. Use Fullscreen or Open in New Tab for clean pointer lock.",
      "externalUrl": "https://eaglercraftgame.github.io/go/minecraft-1.5.2/",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Left / Right Click",
          "action": "Mine & Place Blocks"
        },
        {
          "key": "Space / Shift",
          "action": "Jump & Sneak"
        },
        {
          "key": "E / 1 - 9",
          "action": "Inventory & Hotbar"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQyjcEDWRVYzTouM2pUMaZoNrp9Xr1hCiDZqV_BdDkrksqUN8HAg6moL5wN&s=10",
      "iframeHtml": "<iframe src=\"./games/eaglercraft-1-5-2.html\" title=\"Eaglercraft 1.5.2\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/eaglercraft-1-5-2.html",
        "title": "Eaglercraft 1.5.2",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "eggy-car",
      "title": "Eggy Car",
      "category": "Racing",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Physics hill-climb balancing challenge! Drive up steep bumps, collect coins and freeze power-ups, and keep the fragile egg safe inside your car.",
      "tip": "Tap or hold D / Right Arrow to accelerate and A / Left Arrow to brake smoothly so the egg stays balanced on your roof.",
      "note": "If the primary source is blocked or slow, If the primary source is blocked, a backup switches in automatically.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbxO2Ld-ToSSwEMhOfbfBMjTwsLGHqWx8XKS3FCKl0F8GmzH4h3EFYhDGI-RXVdY5uhe/exec",
      "controls": [
        {
          "key": "D / Right Arrow",
          "action": "Gas / Accelerate"
        },
        {
          "key": "A / Left Arrow",
          "action": "Brake / Reverse"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRce1eU9qzkF33VlQJkMUTRp4HClGA_OzdbU8CC7geAHg&s",
      "iframeHtml": "<iframe src=\"./games/eggy-car.html\" title=\"Eggy Car\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/eggy-car.html",
        "title": "Eggy Car",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "elastic-man",
      "title": "Elastic Man",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Classic",
      "featured": false,
      "imageFit": "contain",
      "description": "Oddly satisfying 3D interactive rubber-face physics toy. Pinch, stretch, tug, and snap the elastic face in real time and watch it wobble back.",
      "tip": "Click and drag anywhere across the face with your mouse or finger to stretch it, and switch between Medium and High quality in the corner.",
      "note": "Runs cleanly inside the browser stage via WebGL with crisp interactive physics.",
      "externalUrl": "./games/elastic-man-embed.html",
      "controls": [
        {
          "key": "Mouse Drag / Touch",
          "action": "Pinch & Stretch Face"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZO1J6p6r6YPxM3bNiUH-_D5_bgKm5g-f9zFJhkqU10A&s=10",
      "iframeHtml": "<iframe src=\"./games/elastic-man.html\" title=\"Elastic Man\" allow=\"fullscreen; autoplay; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/elastic-man.html",
        "title": "Elastic Man",
        "allow": "fullscreen; autoplay; encrypted-media"
      }
    },
    {
      "id": "epik-editor",
      "title": "EPIK AI Photo & Video Editor",
      "category": "Social",
      "players": "Creative App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Edit photos, apply filters, retouch portraits, and design social clips with EPIK via now.gg cloud streaming.",
      "tip": "Fullscreen mode gives the most workspace for fine sliders and brush tools.",
      "note": "Launches EPIK AI Photo & Video Editor via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fsnow-corporation%2F8755%2Fepik-ai-photo-video-editor.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Tools, Filters & Sliders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/8755/icon/epik-ai-photo-video-editor.png",
      "iframeHtml": "<iframe src=\"./games/epik-editor.html\" title=\"EPIK AI Photo &amp; Video Editor\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/epik-editor.html",
        "title": "EPIK AI Photo & Video Editor",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; pointer-lock; gamepad"
      }
    },
    {
      "id": "facebook",
      "title": "Facebook",
      "category": "Social",
      "players": "Social App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Scroll your feed, check groups, watch Reels, and message friends via now.gg cloud streaming with automatic CloudMoon fallback if blocked.",
      "tip": "Use Fullscreen for a comfortable mobile or desktop viewport, and try the CloudMoon backup if the first mirror times out.",
      "note": "Launches Facebook via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fmeta-platforms-inc%2F1226%2Ffacebook.html",
      "controls": [
        {
          "key": "Scroll / Swipe",
          "action": "Browse Feed & Reels"
        },
        {
          "key": "Click / Tap",
          "action": "Open Posts & Groups"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/12KEJDhgk6oyE1VgmfCuFzFrQripZ_endElbvEhU1rZawQgV3RI-v3II8fDslI1sdC_WKBkmtxS3jxuIihk33Q=w240-h480-rw",
      "iframeHtml": "<iframe src=\"./games/facebook.html\" title=\"Facebook\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/facebook.html",
        "title": "Facebook",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "fireboy-and-watergirl",
      "title": "Fireboy and Watergirl",
      "category": "Puzzle",
      "players": "1-2 Players",
      "difficulty": "Co-op Platformer",
      "featured": false,
      "imageFit": "contain",
      "description": "Team up with a friend or control both heroes to solve lever puzzles, dodge opposing pools, and reach the temple exits.",
      "tip": "Fireboy passes safely through lava while Watergirl crosses water—both must avoid green acid!",
      "note": "Primary launches Forest Temple via now.gg proxy; alternate launches Fireboy & Watergirl 5: Elements.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fagame%2F51028%2Ffireboy-and-watergirl-1-forest-temple.html",
      "controls": [
        {
          "key": "Arrow Keys",
          "action": "Move Fireboy"
        },
        {
          "key": "WASD",
          "action": "Move Watergirl"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/pmUNoC-Lu07skSH9LtfybfpIfN46fja-pfwj2TaxhbBYpmCDW1SYPM8-TSt_R4RAPAOw8Wfn4-zmA3AGpuv0lw",
      "iframeHtml": "<iframe src=\"./games/fireboy-and-watergirl.html\" title=\"Fireboy and Watergirl\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/fireboy-and-watergirl.html",
        "title": "Fireboy and Watergirl",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "five-nights-at-freddys",
      "title": "Five Nights at Freddy's",
      "category": "Horror",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "cover",
      "description": "Survive the night shift at Freddy Fazbear's Pizza by monitoring security cameras, checking hall lights, and sealing doors before power runs out.",
      "tip": "Click the side door and light switches, or hover over the bottom bar to cycle security cameras.",
      "note": "If the primary mirror is slow or blocked, If the primary source is blocked, a backup switches in automatically.",
      "controls": [
        {
          "key": "Mouse Click",
          "action": "Doors, lights & camera monitor"
        },
        {
          "key": "Bottom Hover",
          "action": "Open / close cameras"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVMQ46LAH2ttIiF16HyAO2u69MlUbNdq5YzwvRwhNqYa71jP86uC14LjI&s=10",
      "iframeHtml": "<iframe src=\"./games/fnaf.html\" title=\"Five Nights at Freddy's\" allow=\"fullscreen; autoplay; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/fnaf.html",
        "title": "Five Nights at Freddy's",
        "allow": "fullscreen; autoplay; encrypted-media"
      }
    },
    {
      "id": "five-nights-at-freddys-2",
      "title": "Five Nights at Freddy's 2",
      "category": "Horror",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "cover",
      "description": "Return to the reopened pizzeria with no security doors—rely on your flashlight, Freddy mask, and the Prize Corner music box to survive.",
      "tip": "Hold Ctrl for the hallway flashlight, hold Left Click on CAM 11 to wind the Music Box, and hover Bottom-Left for the Freddy Mask or Bottom-Right for the Monitor.",
      "note": "Click inside the stage once loaded to focus mouse and keyboard controls, or use Open in New Tab inside the launcher.",
      "externalUrl": "https://storage.googleapis.com/freezenova/all/2024/more2/five-nights-at-freddys-2/index-gg.html",
      "controls": [
        {
          "key": "Ctrl",
          "action": "Hallway & Cam Flashlight"
        },
        {
          "key": "Left Click (Hold)",
          "action": "Wind CAM 11 Music Box"
        },
        {
          "key": "Bottom-Left Hover",
          "action": "Equip Freddy Mask"
        },
        {
          "key": "Bottom-Right Hover",
          "action": "Toggle Camera Monitor"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNCpAiVY_KtkMyyP-dA2Ovbgr8gtxss6eUhs_3s83f9Q&s=10",
      "iframeHtml": "<iframe src=\"./games/fnaf-2.html\" title=\"Five Nights at Freddy's 2\" allow=\"autoplay; fullscreen; gamepad; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/fnaf-2.html",
        "title": "Five Nights at Freddy's 2",
        "allow": "autoplay; fullscreen; gamepad; encrypted-media"
      }
    },
    {
      "id": "five-nights-at-freddys-3",
      "title": "Five Nights at Freddy's 3",
      "category": "Horror",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "cover",
      "description": "Manage aging cameras, audio lures, vent seals, and maintenance systems inside Fazbear's Fright as Springtrap stalks the halls.",
      "tip": "Play audio cues on nearby cameras to lure Springtrap away and use the left maintenance panel to reboot failed systems.",
      "note": "Initial project archive load can take a few moments. If the primary source is blocked, a backup switches in automatically.",
      "controls": [
        {
          "key": "Mouse Click",
          "action": "Cameras, audio lure & vents"
        },
        {
          "key": "Left Panel",
          "action": "Reboot system errors"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTXzB94K3FU4u9lqoANgAWCYz5KMhpYz_77gPr6F4np6A&s=10",
      "iframeHtml": "<iframe src=\"./games/fnaf-3.html\" title=\"Five Nights at Freddy's 3\" allow=\"fullscreen; autoplay; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/fnaf-3.html",
        "title": "Five Nights at Freddy's 3",
        "allow": "fullscreen; autoplay; encrypted-media"
      }
    },
    {
      "id": "football-bros",
      "title": "Football Bros",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Call big plays, launch deep passes, stiff-arm defenders, and score touchdowns in fast-paced arcade football matchups.",
      "tip": "Solo: Move with W A S D or Arrows and use Space, G, or X to snap, pass, dive, and tackle. 2P: P1 uses W A S D + G and P2 uses Arrows + L.",
      "note": "Click inside the field once loaded so keyboard controls respond cleanly during kickoffs and snaps.",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move & Run Routes (1P)"
        },
        {
          "key": "Space / G / X",
          "action": "Snap, Pass, Dive & Tackle (1P)"
        },
        {
          "key": "W A S D + G",
          "action": "Player 1 Controls (2P)"
        },
        {
          "key": "Arrows + L",
          "action": "Player 2 Controls (2P)"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQtKY1LJDKXm1POm94vtC-36d60xdIRoExXU6DraW1nVw&s",
      "iframeHtml": "<iframe src=\"./games/football-bros.html\" title=\"Football Bros\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/football-bros.html",
        "title": "Football Bros",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "fortnite",
      "title": "Fortnite",
      "category": "Shooter",
      "players": "Multiplayer",
      "difficulty": "Xbox Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Drop into Battle Royale, Zero Build, Reload, LEGO Fortnite, and Festival through free official cloud streaming via Xbox Cloud Gaming, Amazon Luna, or GeForce NOW.",
      "tip": "Play free on Xbox Cloud Gaming with just a free Microsoft account — no Game Pass subscription required. Use Open Official tab if login cookies are blocked inside frames.",
      "note": "Streams Fortnite via Xbox Cloud Gaming, Amazon Luna, or NVIDIA GeForce NOW.",
      "externalUrl": "https://www.xbox.com/en-US/play/games/fortnite/BT5P2X999VH2",
      "controls": [
        {
          "key": "WASD",
          "action": "Move"
        },
        {
          "key": "Mouse",
          "action": "Aim & Shoot"
        },
        {
          "key": "Space",
          "action": "Jump / Glider"
        },
        {
          "key": "Controller",
          "action": "Xbox / PS Gamepad Supported"
        }
      ],
      "thumbnail": "./games/covers/fortnite.jpg",
      "iframeHtml": "<iframe src=\"./games/fortnite.html\" title=\"Fortnite\" allow=\"autoplay; fullscreen; gamepad; clipboard-read; clipboard-write; encrypted-media; pointer-lock; accelerometer; gyroscope\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/fortnite.html",
        "title": "Fortnite",
        "allow": "autoplay; fullscreen; gamepad; clipboard-read; clipboard-write; encrypted-media; pointer-lock; accelerometer; gyroscope"
      }
    },
    {
      "id": "free-fire",
      "title": "Free Fire",
      "category": "Shooter",
      "players": "Multiplayer",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Drop onto the island, loot weapons, outlast 49 rivals, and secure the Booyah in Garena Free Fire via now.gg with CloudMoon backup.",
      "tip": "Switch to Fullscreen and click inside the canvas to lock aiming controls.",
      "note": "Launches Free Fire via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fgarena-international-i%2F1398%2Ffree-fire.html",
      "controls": [
        {
          "key": "WASD",
          "action": "Move"
        },
        {
          "key": "Mouse",
          "action": "Aim & Shoot"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.dts.freefireth/icon/free-fire.png",
      "iframeHtml": "<iframe src=\"./games/free-fire.html\" title=\"Free Fire\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/free-fire.html",
        "title": "Free Fire",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "friday-night-funkin",
      "title": "Friday Night Funkin'",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Rhythm Battle",
      "featured": false,
      "imageFit": "contain",
      "description": "Hit arrow prompts in sync with funky hip-hop tracks to out-sing every rival week and win the rhythm showdown.",
      "tip": "Play with both hands on DF/JK or WASD + Arrow keys for faster double-note sections.",
      "note": "Launches FNF via now.gg proxy with the official funkin.me mirror as backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fninjamuffin99%2F51181%2Ffriday-night-funkin.html",
      "controls": [
        {
          "key": "Arrow Keys / WASD",
          "action": "Hit Rhythm Notes"
        },
        {
          "key": "Enter",
          "action": "Confirm / Pause"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQifi0Na_o17HEyeswGWKadQmTPfHhZ7DaIGPwCn7UL14tr0Fc31ZzCE0&s=10",
      "iframeHtml": "<iframe src=\"./games/friday-night-funkin.html\" title=\"Friday Night Funkin'\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/friday-night-funkin.html",
        "title": "Friday Night Funkin'",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "funny-shooter",
      "title": "Funny Shooter",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Blast through waves of comical low-poly red fighters, giants, and rocket-toting enemies across stylized open arenas with a chaotic arsenal.",
      "tip": "Click inside the arena to lock mouse look. Move with WASD, sprint with Shift, jump with Space, fire with Left Click, and swap guns with 1–7.",
      "note": "Initial Unity WebGL download can take a few seconds. Use Fullscreen or Open in New Tab for smooth cursor capture.",
      "externalUrl": "https://crisisapple89.github.io/games/games/FunnyShooter/index.html",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Mouse / Left Click",
          "action": "Look & Fire"
        },
        {
          "key": "Shift / Space",
          "action": "Sprint & Jump"
        },
        {
          "key": "1 - 7 / R",
          "action": "Swap Weapons & Reload"
        }
      ],
      "thumbnail": "https://imgs.crazygames.com/funny-shooter---destroy-all_16x9/20241118080945/funny-shooter---destroy-all_16x9-cover?metadata=none&quality=60&height=4421",
      "iframeHtml": "<iframe src=\"./games/funny-shooter.html\" title=\"Funny Shooter\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/funny-shooter.html",
        "title": "Funny Shooter",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "funny-shooter-2",
      "title": "Funny Shooter 2",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Upgraded chaotic arena FPS sequel featuring wacky bosses, grenade launchers, explosive rifles, and fast wave progression.",
      "tip": "Click inside the arena to lock mouse look. Move with WASD, fire with Left Click, aim with Right Click, toss grenades with G, and swap guns with 1–7.",
      "note": "Initial Unity WebGL download (~34 MB) takes a moment. If the primary source is blocked, a backup switches in automatically.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Left / Right Click",
          "action": "Fire & Aim"
        },
        {
          "key": "Shift / Space",
          "action": "Sprint & Jump"
        },
        {
          "key": "1 - 7 / R / G",
          "action": "Weapons, Reload & Grenade"
        }
      ],
      "thumbnail": "https://imgs.crazygames.com/funny-shooter-2_16x9/20241113090815/funny-shooter-2_16x9-cover?metadata=none&quality=100&width=1200&height=630&fit=crop",
      "iframeHtml": "<iframe src=\"./games/funny-shooter-2.html\" title=\"Funny Shooter 2\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/funny-shooter-2.html",
        "title": "Funny Shooter 2",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "gacha-club",
      "title": "Gacha Club",
      "category": "Sandbox",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Design characters, pick pets, build scenes, and enter mini-game battles in Gacha Club via now.gg with CloudMoon backup.",
      "tip": "Use the Studio tab to layer up to 10 characters with custom props and pets.",
      "note": "Launches Gacha Club via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Flunime%2F2132%2Fgacha-club.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Customize & Battle"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/air.com.lunime.gachaclub/icon/gacha-club.png",
      "iframeHtml": "<iframe src=\"./games/gacha-club.html\" title=\"Gacha Club\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gacha-club.html",
        "title": "Gacha Club",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "gacha-life",
      "title": "Gacha Life",
      "category": "Sandbox",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Create custom anime-style characters, style outfits, and stage skits in Studio Mode in Gacha Life via now.gg with CloudMoon backup.",
      "tip": "Use Studio Mode to place backgrounds, props, and chat bubbles for custom scenes.",
      "note": "Launches Gacha Life via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Flunime%2F5767%2Fgacha-life.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Customize & Pose Characters"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/air.com.lunime.gachalife/icon/gacha-life.png",
      "iframeHtml": "<iframe src=\"./games/gacha-life.html\" title=\"Gacha Life\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gacha-life.html",
        "title": "Gacha Life",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "gacha-life-2",
      "title": "Gacha Life 2",
      "category": "Sandbox",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Enjoy deeper color sliders, custom poses, and expanded wardrobe options in Gacha Life 2 via now.gg with CloudMoon backup.",
      "tip": "Save character codes before switching cloud sessions if you want to back up outfits.",
      "note": "Launches Gacha Life 2 via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Flunime%2F5691%2Fgacha-life-2.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Customize & Create Scenes"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/air.com.lunime.gachalife2/icon/gacha-life-2.png",
      "iframeHtml": "<iframe src=\"./games/gacha-life-2.html\" title=\"Gacha Life 2\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gacha-life-2.html",
        "title": "Gacha Life 2",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "genshin-impact",
      "title": "Genshin Impact",
      "category": "Action",
      "players": "1-4 Players",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Explore the vast fantasy world of Teyvat, master elemental combos, and battle bosses in Genshin Impact via now.gg with CloudMoon backup.",
      "tip": "Enable keyboard mapping inside the cloud toolbar or use fullscreen mode for smoother camera control.",
      "note": "Launches Genshin Impact via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fcognosphere-pte-ltd-%2F1773%2Fgenshin-impact.html",
      "controls": [
        {
          "key": "WASD / Arrows",
          "action": "Move Character"
        },
        {
          "key": "Mouse",
          "action": "Camera & Attack"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.miHoYo.GenshinImpact/icon/genshin-impact.png",
      "iframeHtml": "<iframe src=\"./games/genshin-impact.html\" title=\"Genshin Impact\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/genshin-impact.html",
        "title": "Genshin Impact",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "geometry-dash-lite",
      "title": "Geometry Dash Lite",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Rhythm Runner",
      "featured": false,
      "imageFit": "contain",
      "description": "Jump, fly, and flip through fast neon rhythm levels filled with spikes and beat-synced obstacles. Powered by now.gg through our proxy with a CloudMoon Lite backup gateway.",
      "tip": "Tap, click, or press Space right on the beat—and use Practice Mode checkpoints when learning harder levels.",
      "note": "Primary button launches now.gg through the site proxy; CloudMoon provides a Geometry Dash Lite backup gateway. On static hosts, buttons route into Live Viewport automatically.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Frobtop-games%2F1400%2Fgeometry-dash.html",
      "controls": [
        {
          "key": "Space / Click / Tap",
          "action": "Jump, Fly & Flip"
        },
        {
          "key": "Hold",
          "action": "Continuous Jump or Ship Ascend"
        },
        {
          "key": "ESC / P",
          "action": "Pause Stage"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/StEbdIF-rV4EoYfIdaP07zClA50KSs-i9o12kceyecfw8R0nwYfzqV64h3UlEzh_fCqxyNCj7Bb7ro86pfYDsSU",
      "iframeHtml": "<iframe src=\"./games/geometry-dash-lite.html\" title=\"Geometry Dash Lite\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/geometry-dash-lite.html",
        "title": "Geometry Dash Lite",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "geometry-dash-meltdown",
      "title": "Geometry Dash Meltdown",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Rhythm Runner",
      "featured": false,
      "imageFit": "contain",
      "description": "Blast through molten rhythm stages set to F-777 tracks with razor-sharp jumps, portals, and glowing hazards.",
      "tip": "Keep your eyes ahead of the cube rather than directly on it to react smoothly to speed portals.",
      "note": "Runs Geometry Dash Meltdown via now.gg proxy. Automatically routes into Live Viewport on static hosts.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fcrystalkeeper7%2F51527%2Fgeometry-dash-meltdown.html",
      "controls": [
        {
          "key": "Space / Click / Tap",
          "action": "Jump & Fly"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeKeYFECaEaDel0p2GkM_UBD8roRKLkVnNOQ6CPAUkPQ&s=10",
      "iframeHtml": "<iframe src=\"./games/geometry-dash-meltdown.html\" title=\"Geometry Dash Meltdown\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/geometry-dash-meltdown.html",
        "title": "Geometry Dash Meltdown",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "geometry-dash-subzero",
      "title": "Geometry Dash SubZero",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Rhythm Runner",
      "featured": false,
      "imageFit": "contain",
      "description": "Dash through icy neon levels synced to heavy electronic beats with camera triggers, glowing spikes, and tight timings.",
      "tip": "Follow the audio beat cues on camera zooms so hidden spike patterns never catch you off guard.",
      "note": "Runs Geometry Dash SubZero via now.gg proxy. Automatically routes into Live Viewport on static hosts.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fcrystalkeeper7%2F51526%2Fgeometry-dash-subzero.html",
      "controls": [
        {
          "key": "Space / Click / Tap",
          "action": "Jump & Fly"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_ayTRLXqXRv72yK3AKwQmI3w9Q0MRUmUlIK6FIhxVzQ&s=10",
      "iframeHtml": "<iframe src=\"./games/geometry-dash-subzero.html\" title=\"Geometry Dash SubZero\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/geometry-dash-subzero.html",
        "title": "Geometry Dash SubZero",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "getaway-shootout",
      "title": "Getaway Shootout",
      "category": "Shooter",
      "players": "1-2 Players",
      "difficulty": "Chaotic Duel",
      "featured": false,
      "imageFit": "contain",
      "description": "Hop left and right to race rivals to the extraction vehicle while tossing power-ups and blasting foes off the roof.",
      "tip": "Use timed double-hops to clear barriers faster and grab armor before entering crowded zones.",
      "note": "Routes Getaway Shootout through the proxy with Poki and CrazyGames gateways.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fpoki.com%2Fen%2Fg%2Fgetaway-shootout",
      "controls": [
        {
          "key": "W / E / R",
          "action": "Player 1 Hop & Fire"
        },
        {
          "key": "I / O / P",
          "action": "Player 2 Hop & Fire"
        }
      ],
      "thumbnail": "https://web-games.io/cache/data/image/game/GetawayShootout-f314x314-png.webp",
      "iframeHtml": "<iframe src=\"./games/getaway-shootout.html\" title=\"Getaway Shootout\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/getaway-shootout.html",
        "title": "Getaway Shootout",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "golf-orbit",
      "title": "Golf Orbit",
      "category": "Sports",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Time the power meter to blast golf balls across continents and straight into orbit in Golf Orbit via now.gg.",
      "tip": "Upgrade Bounce and Speed together for massive extra roll distances after landing.",
      "note": "Launches Golf Orbit via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fazerion-casual-games%2F52045%2Fgolf-orbit.html",
      "controls": [
        {
          "key": "Click / Tap",
          "action": "Launch Golf Ball"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/52045/icon/golf-orbit.png",
      "iframeHtml": "<iframe src=\"./games/golf-orbit.html\" title=\"Golf Orbit\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/golf-orbit.html",
        "title": "Golf Orbit",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "google-feud",
      "title": "Google Feud",
      "category": "Puzzle",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Guess the top autocomplete endings across culture, people, names, and questions in Google Feud via now.gg.",
      "tip": "Think of the most common everyday phrases rather than obscure answers to stack streaks.",
      "note": "Launches Google Feud via now.gg proxy with googlefeud.com as a backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fjustin-hook%2F51773%2Fgoogle-feud.html",
      "controls": [
        {
          "key": "Keyboard",
          "action": "Type Guesses"
        },
        {
          "key": "Enter",
          "action": "Submit Answer"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub501.app51773/icon/google-feud.png",
      "iframeHtml": "<iframe src=\"./games/google-feud.html\" title=\"Google Feud\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/google-feud.html",
        "title": "Google Feud",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "gta-3",
      "title": "Grand Theft Auto III",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Open World",
      "featured": false,
      "imageFit": "contain",
      "description": "Explore Liberty City's bustling islands in the classic open-world 3D sandbox. Commandeer cars, evade police stars, and tackle street missions in-browser.",
      "tip": "Click inside the game once loaded to lock the mouse. Use WASD to move or drive, Space for jump/handbrake, Left Click to fire, and F or Enter for vehicles.",
      "note": "Initial browser engine streaming can take a moment. If your host blocks embedded frames, click Open in New Tab inside the launcher.",
      "warning": "This game is intended for mature audiences and contains crude or violent themes. Play at your own discretion.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbwbH1nYESge6q2_BSofY3PRawPm_wCOIt3RhHcSSaofn794LuJasmD-FFEv5DFBk39X9w/exec",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move & Drive"
        },
        {
          "key": "Mouse / Left Click",
          "action": "Camera & Fire"
        },
        {
          "key": "Space",
          "action": "Jump / Handbrake"
        },
        {
          "key": "F / Enter",
          "action": "Enter / Exit Vehicle"
        }
      ],
      "thumbnail": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Grand_Theft_Auto_III_logo.svg/1280px-Grand_Theft_Auto_III_logo.svg.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail",
      "iframeHtml": "<iframe src=\"./games/gta-3.html\" title=\"Grand Theft Auto III\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gta-3.html",
        "title": "Grand Theft Auto III",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "grand-theft-auto-advance",
      "title": "Grand Theft Auto: Advance",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Classic",
      "featured": false,
      "imageFit": "portrait",
      "description": "Classic top-down Liberty City action built for the Game Boy Advance. Roam three city islands, complete crime syndicate jobs, and evade police chases in your browser.",
      "tip": "Use Arrow Keys to move or steer, Z (A Button) to fire or accelerate, X (B Button) to sprint or brake, A / S to cycle weapons, and Enter to enter/exit cars or pause.",
      "note": "Click inside the game once loaded to capture keyboard controls. If your network blocks Apps Script frames, click Open in New Tab inside the launcher.",
      "warning": "This game is intended for mature audiences and contains crude or violent themes. Play at your own discretion.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbyWKrsytpSCc0NsQl7rZQ1_xPQ-EAsQz50DalIlThoqQJNLsqs-NEpMb1V04hs-CAAN/exec",
      "controls": [
        {
          "key": "Arrow Keys",
          "action": "Move & Steer"
        },
        {
          "key": "Z / X",
          "action": "Fire / Accelerate & Sprint / Brake"
        },
        {
          "key": "A / S",
          "action": "Switch Weapons"
        },
        {
          "key": "Enter",
          "action": "Enter / Exit Vehicle & Pause"
        }
      ],
      "thumbnail": "https://m.media-amazon.com/images/M/MV5BYWQ2ZmJjMGYtOThkNi00OTcxLTg1ODItZjVlYzkyMTZhNTQ0XkEyXkFqcGc@._V1_.jpg",
      "iframeHtml": "<iframe src=\"./games/grand-theft-auto-advance.html\" title=\"Grand Theft Auto: Advance\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/grand-theft-auto-advance.html",
        "title": "Grand Theft Auto: Advance",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "grand-theft-auto-iv",
      "title": "Grand Theft Auto IV",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Open World",
      "featured": false,
      "imageFit": "contain",
      "description": "Explore Liberty City in Grand Theft Auto IV through the fiveplay.lol browser port.",
      "tip": "Click inside the game once loaded to focus keyboard and mouse controls. Use Fullscreen for the best open-world view.",
      "note": "Streams directly from gta4.fiveplay.lol. If the host is blocked on your network, you will be notified automatically.",
      "warning": "This game is intended for mature audiences and contains crude or violent themes. Play at your own discretion.",
      "externalUrl": "https://gta4.fiveplay.lol/",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move & Drive"
        },
        {
          "key": "Mouse / Left Click",
          "action": "Camera & Fire"
        },
        {
          "key": "Space",
          "action": "Jump / Handbrake"
        },
        {
          "key": "F / Enter",
          "action": "Enter / Exit Vehicle"
        }
      ],
      "thumbnail": "./games/covers/gta-4.jpg",
      "iframeHtml": "<iframe src=\"./games/gta-4.html\" title=\"Grand Theft Auto IV\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad; clipboard-read; clipboard-write; cross-origin-isolated\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gta-4.html",
        "title": "Grand Theft Auto IV",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad; clipboard-read; clipboard-write; cross-origin-isolated"
      }
    },
    {
      "id": "grand-theft-auto-v",
      "title": "Grand Theft Auto V",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Open World",
      "featured": true,
      "imageFit": "portrait",
      "description": "Drop into Los Santos directly in your browser via playgta5.com.",
      "tip": "Click inside the game once loaded to capture the mouse. Use Fullscreen for the best open-world view.",
      "note": "Streams directly from playgta5.com. If blocked on your network, you will be notified automatically.",
      "warning": "This game is intended for mature audiences and contains crude or violent themes. Play at your own discretion.",
      "externalUrl": "https://playgta5.com/",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move & Drive"
        },
        {
          "key": "Mouse / Left Click",
          "action": "Camera & Aim"
        },
        {
          "key": "Space / Shift",
          "action": "Jump / Sprint"
        },
        {
          "key": "F / Enter",
          "action": "Enter / Exit Vehicle"
        }
      ],
      "thumbnail": "./games/covers/gta-5.jpg",
      "iframeHtml": "<iframe src=\"./games/gta-5.html\" title=\"Grand Theft Auto V\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad; clipboard-read; clipboard-write; cross-origin-isolated\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gta-5.html",
        "title": "Grand Theft Auto V",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad; clipboard-read; clipboard-write; cross-origin-isolated"
      }
    },
    {
      "id": "grand-theft-auto-san-andreas",
      "title": "Grand Theft Auto: San Andreas",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Open World",
      "featured": false,
      "imageFit": "contain",
      "description": "Return to Grove Street and explore Los Santos, San Fierro, and Las Venturas in this browser-compiled open-world port. Bypasses Pizza Edition to load the game engine host directly.",
      "tip": "If the embedded player reports a SharedArrayBuffer or cross-origin isolation error, use Open in New Tab inside the launcher for full WebAssembly thread support.",
      "note": "Because this port streams 4.68 GB across 415 game files plus a 95 MB WebAssembly binary CORS-locked to ported2browser.pages.dev, it cannot be bundled locally—so the launcher loads that host directly with mirror and proxy fallbacks.",
      "warning": "This game is intended for mature audiences and contains crude or violent themes. Play at your own discretion.",
      "externalUrl": "https://ported2browser.pages.dev/games/san-andreas/",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move & Steer"
        },
        {
          "key": "Mouse",
          "action": "Camera & Aim (Pointer Lock)"
        },
        {
          "key": "Space / Shift",
          "action": "Jump / Sprint"
        },
        {
          "key": "F / Enter",
          "action": "Enter / Exit Vehicle"
        }
      ],
      "thumbnail": "./games/covers/gta-san-andreas.jpg",
      "iframeHtml": "<iframe src=\"./games/gta-san-andreas.html\" title=\"Grand Theft Auto: San Andreas\" allow=\"autoplay; fullscreen; gamepad; clipboard-read; clipboard-write; accelerometer; gyroscope; cross-origin-isolated; pointer-lock\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gta-san-andreas.html",
        "title": "Grand Theft Auto: San Andreas",
        "allow": "autoplay; fullscreen; gamepad; clipboard-read; clipboard-write; accelerometer; gyroscope; cross-origin-isolated; pointer-lock"
      }
    },
    {
      "id": "grand-theft-auto-vice-city",
      "title": "Grand Theft Auto: Vice City",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Open World",
      "featured": false,
      "imageFit": "cover",
      "description": "Neon-soaked 1980s open-world action adventure. Roam Vice City, drive vehicles along coastal avenues, and take on missions right in your browser.",
      "tip": "Click inside the game once it loads to capture the mouse. Move or drive with WASD, use F or Enter for vehicles, and use Open in New Tab for full pointer lock.",
      "note": "First load can take a few moments on lower-end devices. Wait briefly after starting before refreshing.",
      "warning": "This game is intended for mature audiences and contains crude or violent themes. Play at your own discretion.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbz7Z6-Bu4ADNC8gMENXmNmehk_2xtaJWzez-9nW8k5usSXZp1ucTUO8GxNc-ZLPyWWL/exec",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move & Steer"
        },
        {
          "key": "Mouse",
          "action": "Camera & Aim (Pointer Lock)"
        },
        {
          "key": "Space",
          "action": "Jump / Handbrake"
        },
        {
          "key": "F / Enter",
          "action": "Enter / Exit Vehicle"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcJ6pA1JH-GIlLB9Qzbyqb7fllqqsatgLibCO2n3pQWlrsk9efdrN-PzNo&s=10",
      "iframeHtml": "<iframe src=\"./games/gta-vice-city.html\" title=\"Grand Theft Auto: Vice City\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gta-vice-city.html",
        "title": "Grand Theft Auto: Vice City",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock"
      }
    },
    {
      "id": "granny",
      "title": "Granny",
      "category": "Horror",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Survive five days inside Granny's house, find keys and tools quietly, and escape before she hears a sound via now.gg with CloudMoon backup.",
      "tip": "Stay crouched and avoid knocking over objects — Granny hears everything.",
      "note": "Launches the original Granny via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fdvloper%2F4807%2Fgranny.html",
      "controls": [
        {
          "key": "WASD",
          "action": "Move"
        },
        {
          "key": "Mouse / Tap",
          "action": "Look & Interact"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.dvloper.granny/icon/granny.png",
      "iframeHtml": "<iframe src=\"./games/granny.html\" title=\"Granny\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/granny.html",
        "title": "Granny",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "granny-2",
      "title": "Granny 2",
      "category": "Horror",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "contain",
      "description": "Survive five terrifying days inside a fortified house guarded by both Granny and Grandpa. Unlock the door, boat, or helicopter to escape.",
      "tip": "Use WASD to sneak, C to crouch quietly, and E to interact with locks and items. Watch out for Grandpa's security cameras and shotgun.",
      "note": "Initial WebGL download can take a few moments on first boot. Click inside the stage to capture mouse look.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "E / Space",
          "action": "Interact & Drop Item"
        },
        {
          "key": "C",
          "action": "Crouch"
        },
        {
          "key": "Mouse",
          "action": "Look around"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/X_9WQbosx62FK2V2BK1Tuh2f3FuwyhrznBBodZ6nxGphIC0PwU0YxTVDRpOhbVKquz4UzgZ4SbjwQhVYOvEGnA",
      "iframeHtml": "<iframe src=\"./games/granny-2.html\" title=\"Granny 2\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/granny-2.html",
        "title": "Granny 2",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "granny-3",
      "title": "Granny 3",
      "category": "Horror",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "contain",
      "description": "Explore a massive locked mansion watched over by Granny, Grandpa, and Slendrina. Gather items to escape via the drawbridge or train.",
      "tip": "Move with WASD, crouch with C, interact with E, and turn away immediately whenever Slendrina appears.",
      "note": "Large multi-part Unity WebGL download; wait 10–20 seconds during initial boot.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "E / Space",
          "action": "Interact & Drop Item"
        },
        {
          "key": "C",
          "action": "Crouch"
        },
        {
          "key": "Mouse",
          "action": "Look around"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/FTsaARkE4CofFloYKDvfVuM11RRnOWITPFHVfGl2Ted1Xa-1VjrW2oWknGqXwc0LVlh0zXDDO6-zNSpBqES-",
      "iframeHtml": "<iframe src=\"./games/granny-3.html\" title=\"Granny 3\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/granny-3.html",
        "title": "Granny 3",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "gun-mayhem-1",
      "title": "Gun Mayhem 1",
      "category": "Action",
      "players": "1-4 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Classic chaotic 2D platform arena shooter. Grab weapon crates, unleash heavy recoil, and knock rival fighters off floating stages.",
      "tip": "Player 1 moves with Arrow Keys and fires with Z / throws dynamite with X. Grab falling crates for upgraded guns and perks.",
      "note": "Runs via Ruffle Flash emulation. If the primary source is blocked, a backup switches in automatically.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbwQuFoQjbzIC7BuI9rhdla4vamr-rbsS1uZjz6ydWkMp2rTaTWRTKe11s8RmlGzxvNzqg/exec",
      "controls": [
        {
          "key": "Arrow Keys",
          "action": "Player 1 Move & Jump"
        },
        {
          "key": "Z / X",
          "action": "Primary Fire & Dynamite"
        },
        {
          "key": "W A S D + T / Y",
          "action": "Player 2 Controls"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRW7CHAGnHvJ9JTo8498iMqNN4Fm4G9c_hixl6Jj1quqPtKoD-LZmxNt_s&s=10",
      "iframeHtml": "<iframe src=\"./games/gun-mayhem-1.html\" title=\"Gun Mayhem 1\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gun-mayhem-1.html",
        "title": "Gun Mayhem 1",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "gun-mayhem-2",
      "title": "Gun Mayhem 2",
      "category": "Action",
      "players": "1-4 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Bigger weapons, campaign missions, and wild multi-player platform arenas in Gun Mayhem 2: More Mayhem.",
      "tip": "Use Arrow Keys to jump and dodge, Z to shoot, and X for explosives. Check Settings to customize multi-player keybinds.",
      "note": "Runs via Ruffle Flash emulation directly inside the stage; click inside to focus controls.",
      "externalUrl": "./games/gun-mayhem-2-embed.html",
      "controls": [
        {
          "key": "Arrow Keys",
          "action": "Player 1 Move & Jump"
        },
        {
          "key": "Z / X",
          "action": "Primary Fire & Explosives"
        },
        {
          "key": "W A S D + T / Y",
          "action": "Player 2 Controls"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuk4nvmaOtvVc5_aknDe4Vnx20UBfFO3ezPpGcgfM4xi2_Nz7HjlWjI0NN&s=10",
      "iframeHtml": "<iframe src=\"./games/gun-mayhem-2.html\" title=\"Gun Mayhem 2\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gun-mayhem-2.html",
        "title": "Gun Mayhem 2",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "gun-mayhem-redux",
      "title": "Gun Mayhem Redux",
      "category": "Action",
      "players": "1-4 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Reimagined edition of the arena platform shooter featuring redesigned weapons, dynamic arenas, and fast-paced local multiplayer brawls.",
      "tip": "Move with Arrow Keys, double-jump over ledges, fire with Z, and blast opponents away with X explosives.",
      "note": "Runs via standalone Ruffle Flash emulation; click inside the stage once loaded to capture keyboard controls.",
      "controls": [
        {
          "key": "Arrow Keys",
          "action": "Move & Double Jump"
        },
        {
          "key": "Z / X",
          "action": "Primary Fire & Explosives"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsHjRwgLBMhDqcYbc2FYaxjp8KcnqBabOmh4yfbRYk_AlkqZoRDxPgSpY6&s=10",
      "iframeHtml": "<iframe src=\"./games/gun-mayhem-redux.html\" title=\"Gun Mayhem Redux\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gun-mayhem-redux.html",
        "title": "Gun Mayhem Redux",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "gunspin",
      "title": "GunSpin",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Classic",
      "featured": false,
      "imageFit": "contain",
      "description": "Physics gun-flipping launcher! Time every shot so recoil blasts your spinning firearm farther across the desert to collect ammo crates and upgrade weapons.",
      "tip": "Click, tap, or press Space right when the barrel aims behind and below you to boost forward momentum and snag ammo crates.",
      "note": "Earned coins, weapon upgrades, and distance records save locally in your browser between runs.",
      "externalUrl": "https://23azostore.github.io/s/gunspin/",
      "controls": [
        {
          "key": "Left Click / Space",
          "action": "Fire Recoil Burst"
        }
      ],
      "thumbnail": "https://web-games.io/cache/data/image/game/GunSpin-f314x314-png.webp",
      "iframeHtml": "<iframe src=\"./games/gunspin.html\" title=\"GunSpin\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/gunspin.html",
        "title": "GunSpin",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "honkai-star-rail",
      "title": "Honkai: Star Rail",
      "category": "Strategy",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Board the Astral Express and lead tactical turn-based space battles across galaxies in Honkai: Star Rail via now.gg.",
      "tip": "Click inside the game window to trigger skills and switch battle speed with mouse or touch controls.",
      "note": "Launches Honkai: Star Rail via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fcognosphere-pte-ltd%2F1591%2Fhonkai-star-rail.html",
      "controls": [
        {
          "key": "WASD",
          "action": "Explore Areas"
        },
        {
          "key": "Mouse / Tap",
          "action": "Combat Commands"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.HoYoverse.hkrpgoversea/icon/honkai-star-rail.png",
      "iframeHtml": "<iframe src=\"./games/honkai-star-rail.html\" title=\"Honkai: Star Rail\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/honkai-star-rail.html",
        "title": "Honkai: Star Rail",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "idle-guy",
      "title": "Idle Guy",
      "category": "Strategy",
      "players": "1 Player",
      "difficulty": "Casual",
      "featured": false,
      "imageFit": "cover",
      "description": "Start from humble beginnings and climb the life ladder in this 9:16 portrait simulator. Work jobs, balance health and happiness, invest in stocks or crypto, and build an empire.",
      "tip": "Left Click to earn cash, pick jobs, and buy upgrades. Scroll down or drag inside the 9:16 frame to reach menus and lower panels.",
      "note": "Centered in a 9:16 portrait viewport without horizontal stretching, with vertical scrolling enabled inside the stage.",
      "controls": [
        {
          "key": "Mouse Wheel / Scroll",
          "action": "Scroll Menus & Viewport"
        },
        {
          "key": "Left Click",
          "action": "Work, Buy Upgrades & Invest"
        },
        {
          "key": "Click & Drag",
          "action": "Swipe Lists & Panels"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTdhU0binv7gdX1pUpyp9OFo1lA0UZnd806jo0R3C9Obw&s=10",
      "iframeHtml": "<iframe src=\"./games/idle-guy.html\" title=\"Idle Guy\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/idle-guy.html",
        "title": "Idle Guy",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "infinite-craft",
      "title": "Infinite Craft",
      "category": "Strategy",
      "players": "1 Player",
      "difficulty": "Casual",
      "featured": false,
      "imageFit": "cover",
      "description": "Combine Water, Fire, Wind, and Earth to unlock hundreds of elements, inventions, myths, and endless procedural First Discoveries saved automatically in your browser.",
      "tip": "Drag elements onto the canvas and drop them together to combine—or click two sidebar items in sequence to craft fast. Double-click any item to duplicate, or right-click to remove.",
      "note": "Runs locally with zero third-party network blocks and automatically saves all discovered elements in your browser storage.",
      "externalUrl": "./games/infinite-craft-embed.html",
      "controls": [
        {
          "key": "Mouse Drag & Drop",
          "action": "Combine Elements on Canvas"
        },
        {
          "key": "Click Pair",
          "action": "Quick-Craft from Sidebar"
        },
        {
          "key": "Double Click / Right Click",
          "action": "Duplicate or Remove Item"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdGQ0ao5ut5fswk1BG_nuwSdavSjMBzprR10KbGTaiwQ&s=10",
      "iframeHtml": "<iframe src=\"./games/infinite-craft.html\" title=\"Infinite Craft\" allow=\"fullscreen; autoplay; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/infinite-craft.html",
        "title": "Infinite Craft",
        "allow": "fullscreen; autoplay; encrypted-media"
      }
    },
    {
      "id": "instagram",
      "title": "Instagram",
      "category": "Social",
      "players": "Social App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Browse Stories, swipe through Reels, explore photos, and message friends using now.gg cloud streaming with automatic CloudMoon fallback if blocked.",
      "tip": "Tap Fullscreen on phones or tablets for the cleanest vertical feed experience.",
      "note": "Launches Instagram via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Finstagram%2F1228%2Finstagram.html",
      "controls": [
        {
          "key": "Scroll / Swipe",
          "action": "Feed, Stories & Reels"
        },
        {
          "key": "Click / Tap",
          "action": "Like, Comment & DMs"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/yHi59jmO_lVamcyJ1i3rM1_E8bAiAspShnGjjURq05ipQQSUksO3QVEsXTegRSqul038-4YNA7O644XAcx251Q=w240-h480-rw",
      "iframeHtml": "<iframe src=\"./games/instagram.html\" title=\"Instagram\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/instagram.html",
        "title": "Instagram",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "krunker",
      "title": "Krunker",
      "category": "Shooter",
      "players": "Multiplayer",
      "difficulty": "Fast Arena FPS",
      "featured": false,
      "imageFit": "cover",
      "description": "Jump into high-speed pixelated arena gunfights with slide-hopping movement, custom maps, and quick respawn classes.",
      "tip": "Master slide-hopping by crouching right before landing while holding jump to zoom across lanes.",
      "note": "Launches Krunker through now.gg proxy with automatic krunker.io fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fyendis-entertainment%2F51644%2Fkrunker.html",
      "controls": [
        {
          "key": "WASD / Space / Shift",
          "action": "Move, Jump & Crouch-Slide"
        },
        {
          "key": "Mouse / R",
          "action": "Aim, Shoot & Reload"
        }
      ],
      "thumbnail": "https://assets.krunker.io/promo/og_1200x630.jpg",
      "iframeHtml": "<iframe src=\"./games/krunker.html\" title=\"Krunker\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/krunker.html",
        "title": "Krunker",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "madalin-cars-multiplayer",
      "title": "Madalin Cars Multiplayer",
      "category": "Racing",
      "players": "Multiplayer",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Pick supercars, launch off desert ramps, and cruise open maps with other players in Madalin Cars Multiplayer via now.gg.",
      "tip": "Press C to swap camera views and R to flip or reset your car cleanly.",
      "note": "Launches Madalin Cars Multiplayer via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fmadalin-games%2F51752%2Fmadalin-cars-multiplayer.html",
      "controls": [
        {
          "key": "WASD / Arrows",
          "action": "Drive"
        },
        {
          "key": "Shift / Space",
          "action": "Nitro & Handbrake"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub501.app51752/icon/madalin-cars-multiplayer.png",
      "iframeHtml": "<iframe src=\"./games/madalin-cars-multiplayer.html\" title=\"Madalin Cars Multiplayer\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/madalin-cars-multiplayer.html",
        "title": "Madalin Cars Multiplayer",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "madden-nfl-mobile",
      "title": "Madden NFL Mobile",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Call plays, draft NFL stars, and drive downfield for touchdowns in Madden NFL Mobile via now.gg with CloudMoon backup.",
      "tip": "Tap receivers carefully or use fullscreen to spot open routes downfield.",
      "note": "Launches Madden NFL Mobile via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Felectronic-arts%2F1731%2Fmadden-nfl-24-mobile-football.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Select Plays & Pass"
        },
        {
          "key": "WASD / Drag",
          "action": "Run With Ball"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.ea.gp.maddennfl21mobile/icon/madden-nfl-24-mobile-football.png",
      "iframeHtml": "<iframe src=\"./games/madden-nfl-mobile.html\" title=\"Madden NFL Mobile\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/madden-nfl-mobile.html",
        "title": "Madden NFL Mobile",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "make-sure-its-closed",
      "title": "Make Sure It's Closed",
      "displayTitle": "M̷̆á̴k̷̾e̵͛ ̵͝S̸̀u̷͒r̵̿ẻ̸ ̸̔Ĩ̷t̸͆'̴̒s̵͌ ̷̄C̷̈l̸̏ȏ̴s̴̀e̷͒d̸͑",
      "titleStyle": "glitch-red",
      "category": "Horror",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "contain",
      "description": "Atmospheric short psychological horror game where checking locks, listening closely in the dark, and keeping the garage door shut is the only way through the night.",
      "tip": "Look around with your Mouse and Left Click switches or panels to keep the door shut tight. No walking keys needed.",
      "note": "Initial Unity WebGL download can take a few moments. Use Fullscreen or Open in New Tab for clean pointer lock.",
      "externalUrl": "./games/make-sure-its-closed-embed.html",
      "controls": [
        {
          "key": "Mouse Move",
          "action": "Look around"
        },
        {
          "key": "Left Click",
          "action": "Close / Press Door Switch"
        }
      ],
      "thumbnail": "https://horrorgames.io/data/image/game/make-sure-its-closed-horror1.png",
      "iframeHtml": "<iframe src=\"./games/make-sure-its-closed.html\" title=\"Make Sure It's Closed\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/make-sure-its-closed.html",
        "title": "Make Sure It's Closed",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "mathway",
      "title": "Mathway",
      "category": "Social",
      "players": "Study App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Check homework and solve algebra, trig, and statistics problems with Mathway on now.gg cloud streaming.",
      "tip": "Try the Web Proxy backup if you prefer the lightweight desktop web calculator.",
      "note": "Launches Mathway via now.gg proxy with mathway.com as a backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fchegg-inc%2F8764%2Fmathway-scan-solve-problems.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Select Math Symbols"
        },
        {
          "key": "Keyboard",
          "action": "Type Equations"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/8_ADWSz__i0NW9ZjI40VZNovpyJmkm-ioerbDGd4XeBCjgL63YEbsSvl18CZy_JyUEjCf2UcV87Qr_tGnEtv-w=s0-br30",
      "iframeHtml": "<iframe src=\"./games/mathway.html\" title=\"Mathway\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/mathway.html",
        "title": "Mathway",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "melon-sandbox",
      "title": "Melon Sandbox",
      "category": "Sandbox",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Experiment with ragdolls, vehicles, gadgets, and wild physics contraptions in Melon Sandbox via now.gg with CloudMoon backup.",
      "tip": "Pause time while wiring up contraptions, then unpause to watch the physics play out.",
      "note": "Launches Melon Sandbox via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fplayducky%2F7199%2Fmelon-sandbox.html",
      "controls": [
        {
          "key": "Mouse / Drag",
          "action": "Spawn & Move Objects"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.studio27.MelonPlayground/icon/melon-pg.png",
      "iframeHtml": "<iframe src=\"./games/melon-sandbox.html\" title=\"Melon Sandbox\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/melon-sandbox.html",
        "title": "Melon Sandbox",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "microsoft-copilot",
      "title": "Microsoft Copilot",
      "category": "Social",
      "players": "AI App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Get answers, write drafts, and explore ideas with Microsoft Copilot via now.gg cloud streaming.",
      "tip": "Click the cloud screen once loaded to activate typing and scrolling controls.",
      "note": "Launches Microsoft Copilot via now.gg proxy with copilot.microsoft.com as a backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fmicrosoft-corporation%2F8765%2Fmicrosoft-copilot.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Navigate & Tap"
        },
        {
          "key": "Keyboard",
          "action": "Type Messages"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/8765/icon/microsoft-copilot.png",
      "iframeHtml": "<iframe src=\"./games/microsoft-copilot.html\" title=\"Microsoft Copilot\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/microsoft-copilot.html",
        "title": "Microsoft Copilot",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; pointer-lock; gamepad"
      }
    },
    {
      "id": "minecraft",
      "title": "Minecraft Education",
      "category": "Sandbox",
      "players": "Multiplayer",
      "difficulty": "Sandbox Classic",
      "featured": false,
      "imageFit": "contain",
      "description": "Explore blocky worlds, build creative projects, and experiment with chemistry and coding in Minecraft Education via cloud proxy. Note: Eaglercraft 1.5.2 is also available separately in the catalog.",
      "tip": "Try Eaglercraft 1.5.2 in the catalog for classic offline Java-style gameplay, or CloudMoon here for Minecraft Education.",
      "note": "Launches Minecraft Education via CloudMoon proxy with now.gg Paper Minecraft as backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fweb.cloudmoonapp.com%2Fgame%2Fcom.mojang.minecraftedu%2F",
      "controls": [
        {
          "key": "WASD / Space",
          "action": "Move & Jump"
        },
        {
          "key": "Click / E",
          "action": "Mine, Place & Inventory"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSiTvfquFdJSji9GwZ_QVvGrauLtEOtNenZp2sw6zgC4_UpuGzE8OLnx1U&s=10",
      "iframeHtml": "<iframe src=\"./games/minecraft.html\" title=\"Minecraft Education\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/minecraft.html",
        "title": "Minecraft Education",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "moto-x3m",
      "title": "Moto X3M",
      "category": "Racing",
      "players": "1 Player",
      "difficulty": "Stunt Trials",
      "featured": false,
      "imageFit": "contain",
      "description": "Flip, boost, and land gnarly dirt-bike stunts over explosive barrels, moving loops, and spike traps to beat the clock.",
      "tip": "Every clean frontflip or backflip shaves half a second off your final stage timer.",
      "note": "Primary runs via now.gg proxy with Poki backup gateway.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fmadpuffers%2F51036%2Fmoto-x3m.html",
      "controls": [
        {
          "key": "Up / Down",
          "action": "Gas & Brake"
        },
        {
          "key": "Left / Right",
          "action": "Lean & Flip"
        }
      ],
      "thumbnail": "https://img.poki-cdn.com/cdn-cgi/image/q=78,scq=50,width=1200,height=1200,fit=cover,f=png/2c6d5a46cdbceada277c870ce1c389ee/moto-x3m-logo.jpg",
      "iframeHtml": "<iframe src=\"./games/moto-x3m.html\" title=\"Moto X3M\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/moto-x3m.html",
        "title": "Moto X3M",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "need-for-speed-no-limits",
      "title": "Need for Speed No Limits",
      "category": "Racing",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Customize street cars, chain drifts, fire nitro, and outrun rivals and cops in Need for Speed No Limits via now.gg.",
      "tip": "Swipe up or hit your nitro key straight out of corners to keep top speed.",
      "note": "Launches Need for Speed No Limits via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Felectronic-arts%2F2158%2Fneed-for-speed-no-limits.html",
      "controls": [
        {
          "key": "A / D or Arrows",
          "action": "Steer"
        },
        {
          "key": "Up / W / Drag",
          "action": "Nitro & Drift"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.ea.game.nfs14_row/icon/need-for-speed-no-limits.png",
      "iframeHtml": "<iframe src=\"./games/need-for-speed-no-limits.html\" title=\"Need for Speed No Limits\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/need-for-speed-no-limits.html",
        "title": "Need for Speed No Limits",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "nitro-car",
      "title": "Nitro Car",
      "category": "Racing",
      "players": "Multiplayer",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Rocket-powered multiplayer car soccer! Boost up neon arena walls, execute aerial flips, and score high-velocity goals online.",
      "tip": "Click inside the pitch to focus controls. Drive with WASD, boost with Left Click / K, jump & flip with Right Click / Space, drift or air-roll with Shift (or Q / E), and toggle Ball Cam with C.",
      "note": "If the primary source is slow on your network, If the primary source is blocked, a backup switches in automatically.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Drive & Steer"
        },
        {
          "key": "Left Click / K",
          "action": "Boost"
        },
        {
          "key": "Right Click / Space",
          "action": "Jump, Flip & Dodge"
        },
        {
          "key": "Shift",
          "action": "Powerslide & Air Roll"
        },
        {
          "key": "Q / E",
          "action": "Air Roll Left / Right"
        },
        {
          "key": "C",
          "action": "Toggle Ball Cam"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR03nJ8LOaHAjdlvfbVllMW9A9zWkQ-fgMXXy7zWGs5lA&s=10",
      "iframeHtml": "<iframe src=\"./games/nitro-car.html\" title=\"Nitro Car\" allow=\"autoplay; fullscreen; gamepad; clipboard-write; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/nitro-car.html",
        "title": "Nitro Car",
        "allow": "autoplay; fullscreen; gamepad; clipboard-write; encrypted-media"
      }
    },
    {
      "id": "papas-bakeria",
      "title": "Papa's Bakeria",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Fill crusts, bake golden pies, and pipe whipped toppings neatly. Play Papa's Bakeria via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Bakeria via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51685%2Fpapa-s-bakeria.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51685/icon/papa-s-bakeria.png",
      "iframeHtml": "<iframe src=\"./games/papas-bakeria.html\" title=\"Papa&#39;s Bakeria\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-bakeria.html",
        "title": "Papa's Bakeria",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-burgeria",
      "title": "Papa's Burgeria",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Grill patties to order, flip on time, and stack towering burgers. Play Papa's Burgeria via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Burgeria via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51681%2Fpapa-s-burgeria.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51681/icon/papa-s-burgeria.png",
      "iframeHtml": "<iframe src=\"./games/papas-burgeria.html\" title=\"Papa&#39;s Burgeria\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-burgeria.html",
        "title": "Papa's Burgeria",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-cheeseria",
      "title": "Papa's Cheeseria",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Toast crispy grilled cheese sandwiches and fry loaded sides. Play Papa's Cheeseria via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Cheeseria via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51688%2Fpapa-s-cheeseria.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51688/icon/papa-s-cheeseria.png",
      "iframeHtml": "<iframe src=\"./games/papas-cheeseria.html\" title=\"Papa&#39;s Cheeseria\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-cheeseria.html",
        "title": "Papa's Cheeseria",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-donuteria",
      "title": "Papa's Donuteria",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Cut, fry, glaze, and fill fresh donuts for amusement park visitors. Play Papa's Donuteria via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Donuteria via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51701%2Fpapa-s-donuteria.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51701/icon/papa-s-donuteria.png",
      "iframeHtml": "<iframe src=\"./games/papas-donuteria.html\" title=\"Papa&#39;s Donuteria\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-donuteria.html",
        "title": "Papa's Donuteria",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-freezeria",
      "title": "Papa's Freezeria",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Blend chunky sundaes, mix syrups, and top cups before the rush builds. Play Papa's Freezeria via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Freezeria via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51686%2Fpapa-s-freezeria.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51686/icon/papa-s-freezeria.png",
      "iframeHtml": "<iframe src=\"./games/papas-freezeria.html\" title=\"Papa&#39;s Freezeria\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-freezeria.html",
        "title": "Papa's Freezeria",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-hot-doggeria",
      "title": "Papa's Hot Doggeria",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Grill stadium dogs, pour sodas, and pop fresh popcorn between innings. Play Papa's Hot Doggeria via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Hot Doggeria via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51687%2Fpapa-s-hot-doggeria.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51687/icon/papa-s-hot-doggeria.png",
      "iframeHtml": "<iframe src=\"./games/papas-hot-doggeria.html\" title=\"Papa&#39;s Hot Doggeria\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-hot-doggeria.html",
        "title": "Papa's Hot Doggeria",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-pancakeria",
      "title": "Papa's Pancakeria",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Flip fluffy pancakes, pour maple syrup, and plate hot drinks. Play Papa's Pancakeria via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Pancakeria via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51702%2Fpapa-s-pancakeria.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51702/icon/papa-s-pancakeria.png",
      "iframeHtml": "<iframe src=\"./games/papas-pancakeria.html\" title=\"Papa&#39;s Pancakeria\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-pancakeria.html",
        "title": "Papa's Pancakeria",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-pastaria",
      "title": "Papa's Pastaria",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Boil al dente pasta, ladle sauces, and bake garlic bread for dinner rush. Play Papa's Pastaria via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Pastaria via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51700%2Fpapa-s-pastaria.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51700/icon/papa-s-pastaria.png",
      "iframeHtml": "<iframe src=\"./games/papas-pastaria.html\" title=\"Papa&#39;s Pastaria\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-pastaria.html",
        "title": "Papa's Pastaria",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-pizzeria",
      "title": "Papa's Pizzeria",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Bake pizzas, slice exact wedges, and pile on toppings for picky customers. Play Papa's Pizzeria via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Pizzeria via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51680%2Fpapa-s-pizzeria.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51680/icon/papa-s-pizzeria.png",
      "iframeHtml": "<iframe src=\"./games/papas-pizzeria.html\" title=\"Papa&#39;s Pizzeria\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-pizzeria.html",
        "title": "Papa's Pizzeria",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-scooperia",
      "title": "Papa's Scooperia",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Bake cookies, scoop ice cream, and drizzle sundaes with precision. Play Papa's Scooperia via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Scooperia via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51682%2Fpapa-s-scooperia.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51682/icon/papa-s-scooperia.png",
      "iframeHtml": "<iframe src=\"./games/papas-scooperia.html\" title=\"Papa&#39;s Scooperia\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-scooperia.html",
        "title": "Papa's Scooperia",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-sushiria",
      "title": "Papa's Sushiria",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Cook sushi rice, roll neat makis, slice evenly, and serve bubble tea. Play Papa's Sushiria via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Sushiria via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51698%2Fpapa-s-sushiria.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51698/icon/papa-s-sushiria.png",
      "iframeHtml": "<iframe src=\"./games/papas-sushiria.html\" title=\"Papa&#39;s Sushiria\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-sushiria.html",
        "title": "Papa's Sushiria",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-taco-mia",
      "title": "Papa's Taco Mia",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Cook seasoned meats, spoon salsa, and fold crispy taco orders. Play Papa's Taco Mia via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Taco Mia via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51689%2Fpapa-s-taco-mia.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51689/icon/papa-s-taco-mia.png",
      "iframeHtml": "<iframe src=\"./games/papas-taco-mia.html\" title=\"Papa&#39;s Taco Mia\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-taco-mia.html",
        "title": "Papa's Taco Mia",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "papas-wingeria",
      "title": "Papa's Wingeria",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Fry crispy wings, toss in signature sauces, and arrange symmetrical plates. Play Papa's Wingeria via now.gg cloud streaming.",
      "tip": "Keep multiple stations running at once and remember ticket numbers so rush hours stay high-scoring.",
      "note": "Launches Papa's Wingeria via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fflipline-studios%2F51695%2Fpapa-s-wingeria.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Prep, Cook & Serve Orders"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub807.app51695/icon/papa-s-wingeria.png",
      "iframeHtml": "<iframe src=\"./games/papas-wingeria.html\" title=\"Papa&#39;s Wingeria\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/papas-wingeria.html",
        "title": "Papa's Wingeria",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "paper-minecraft",
      "title": "Paper Minecraft",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Classic",
      "featured": false,
      "imageFit": "contain",
      "description": "Beloved 2D side-scrolling Scratch edition of Minecraft. Gather wood, craft tools, smelt ores, farm crops, and battle creepers in survival or creative mode.",
      "tip": "Move with A / D, jump with W / Space (double-tap to fly), crouch with S, click to mine/place blocks, use 1–9 for the hotbar, E for inventory/chests, and F / Q to eat or drop items.",
      "note": "Play Here uses the fast TurboWarp mirror for Chromebook compatibility. Switch to Play Here (Scratch) or Open in New Tab anytime.",
      "externalUrl": "https://turbowarp.org/54605156/embed",
      "controls": [
        {
          "key": "A / D",
          "action": "Walk Left / Right"
        },
        {
          "key": "W / Space",
          "action": "Jump (Double-Tap to Fly)"
        },
        {
          "key": "S",
          "action": "Crouch"
        },
        {
          "key": "Left Click",
          "action": "Mine & Place Blocks"
        },
        {
          "key": "E",
          "action": "Inventory / Chests"
        },
        {
          "key": "F / Q",
          "action": "Eat Food / Drop Item"
        },
        {
          "key": "1 - 9",
          "action": "Select Hotbar Slot"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLE-pJ1U6BSYf_8FdZUMVKLAba4Ey7gWpW6OUFFLx4Z50Bq9hAOPoc-xE&s=10",
      "iframeHtml": "<iframe src=\"./games/paper-minecraft.html\" title=\"Paper Minecraft\" allow=\"fullscreen; autoplay; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/paper-minecraft.html",
        "title": "Paper Minecraft",
        "allow": "fullscreen; autoplay; encrypted-media"
      }
    },
    {
      "id": "parkour-block-3d",
      "title": "Parkour Block 3D",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Sprint, judge jumps over bubbling lava, and clear dozens of classic voxel parkour courses in Parkour Block 3D via now.gg.",
      "tip": "Tap sprint cleanly and line up corners diagonally for longer leaps.",
      "note": "Launches Parkour Block 3D via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fpoly-games%2F51039%2Fparkour-block-3d.html",
      "controls": [
        {
          "key": "WASD",
          "action": "Move"
        },
        {
          "key": "Space",
          "action": "Jump"
        },
        {
          "key": "Mouse",
          "action": "Look Around"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub483.app51039/icon/parkour-block-3d.png",
      "iframeHtml": "<iframe src=\"./games/parkour-block-3d.html\" title=\"Parkour Block 3D\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/parkour-block-3d.html",
        "title": "Parkour Block 3D",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "perplexity",
      "title": "Perplexity",
      "category": "Social",
      "players": "AI App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Ask research questions and get cited web answers inside Perplexity via now.gg cloud streaming.",
      "tip": "Click inside the viewport before typing queries. If cloud streaming is slow, switch to the Web Proxy backup.",
      "note": "Launches Perplexity via now.gg proxy with perplexity.ai as a web proxy backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fperplexityai%2F11300%2Fperplexity.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Browse Sources"
        },
        {
          "key": "Keyboard",
          "action": "Search & Ask"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/11300/icon/perplexity.png",
      "iframeHtml": "<iframe src=\"./games/perplexity.html\" title=\"Perplexity\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/perplexity.html",
        "title": "Perplexity",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; pointer-lock; gamepad"
      }
    },
    {
      "id": "photomath",
      "title": "Photomath",
      "category": "Social",
      "players": "Study App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Solve algebra, calculus, and word problems step-by-step using Photomath through now.gg cloud streaming.",
      "tip": "Use the built-in math calculator keyboard inside the app to enter equations when no camera is attached.",
      "note": "Launches Photomath via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fgoogle-llc%2F8770%2Fphotomath.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Use Math Keypad"
        },
        {
          "key": "Keyboard",
          "action": "Enter Numbers"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/8770/icon/photomath.png",
      "iframeHtml": "<iframe src=\"./games/photomath.html\" title=\"Photomath\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/photomath.html",
        "title": "Photomath",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "pinterest",
      "title": "Pinterest",
      "category": "Social",
      "players": "Social App",
      "difficulty": "CloudMoon",
      "featured": false,
      "imageFit": "contain",
      "description": "Discover inspiration, outfits, wallpapers, art references, and DIY ideas via CloudMoon cloud streaming or the Pinterest web proxy mirror.",
      "tip": "Pinterest is hosted on CloudMoon (not now.gg). If cloud streaming is busy, switch to the Web Proxy backup.",
      "note": "Launches Pinterest via CloudMoon (com.pinterest) with the official Pinterest web site as a proxied backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fweb.cloudmoonapp.com%2Fgame%2Fcom.pinterest%2F",
      "controls": [
        {
          "key": "Scroll / Swipe",
          "action": "Browse Pins & Boards"
        },
        {
          "key": "Search Bar",
          "action": "Find Ideas & Art"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/VExMwhu9Fe5kz72YnPWP6mHrNA5WfgZ-PJMnBnQmXFpLncTAOaaHtK4b8w7b2xxGxtqycDatYslVyNSLucl9QA=w240-h480-rw",
      "iframeHtml": "<iframe src=\"./games/pinterest.html\" title=\"Pinterest\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/pinterest.html",
        "title": "Pinterest",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "pixel-gun",
      "title": "Pixel Gun",
      "category": "Action",
      "players": "Multiplayer",
      "difficulty": "Competitive",
      "featured": false,
      "imageFit": "contain",
      "description": "Blocky first-person arena shooter packed with pixel weapons, fast movement, and action-packed survival combat.",
      "tip": "Click inside the stage to capture mouse controls. Move with WASD, jump with Space, aim with the mouse, and press 1-5 to swap weapons.",
      "note": "Downloads segmented Unity WebGL files directly inside the launcher; wait briefly during the first boot.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Mouse / Left Click",
          "action": "Aim & Fire"
        },
        {
          "key": "Space",
          "action": "Jump"
        },
        {
          "key": "1 - 5",
          "action": "Switch weapons"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6T-iVzYQrvJk-pO2X165xNUxxphj6Y5FOxMiwOT6qAZAv7ZexamVpwC8&s=10",
      "iframeHtml": "<iframe src=\"./games/pixel-gun.html\" title=\"Pixel Gun\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/pixel-gun.html",
        "title": "Pixel Gun",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "pixel-shooter",
      "title": "Pixel Shooter",
      "category": "Action",
      "players": "Multiplayer",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Fast-paced 2D physics pixel shooting duels where knockback, weapon recoil, and timing decide who stays on the platform.",
      "tip": "Jump with W / Up Arrow, hold Space (or the Shoot button) to aim your barrel, and release to fire. Mouse/touch on-screen buttons are also supported.",
      "note": "Runs cleanly inside the stage; click inside the canvas after loading to focus keyboard input.",
      "externalUrl": "./games/pixel-shooter-embed.html",
      "controls": [
        {
          "key": "W / Up Arrow",
          "action": "Jump"
        },
        {
          "key": "Space / Shoot (Hold)",
          "action": "Hold to Aim & Release to Fire"
        },
        {
          "key": "Mouse / Touch",
          "action": "On-screen Jump & Shoot Buttons"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/IZIU9qADrWbrR9rPRK0_lbPrVqycdL5GENVbt2bKjpQOaZ_H5jCQ42ryAAwTPzR5wehyepCGaILFVVtE2VXuPQ=w240-h480-rw",
      "iframeHtml": "<iframe src=\"./games/pixel-shooter.html\" title=\"Pixel Shooter\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/pixel-shooter.html",
        "title": "Pixel Shooter",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "plants-vs-zombies",
      "title": "Plants vs. Zombies",
      "category": "Strategy",
      "players": "1 Player",
      "difficulty": "Classic",
      "featured": false,
      "imageFit": "cover",
      "description": "Classic backyard tower defense (PvZ). Collect sunlight, plant Peashooters, Wall-nuts, and Cherry Bombs, and stop waves of quirky zombies from reaching your door.",
      "tip": "Use your mouse to gather falling sun and place defensive plants along the five lawn lanes before zombies break through.",
      "note": "Runs via standalone Ruffle Flash emulation directly inside the stage.",
      "controls": [
        {
          "key": "Mouse Click",
          "action": "Collect Sun & Place Plants"
        },
        {
          "key": "Shovel",
          "action": "Dig Up Plants"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBCG9CzjQOq8632ZP6JwHpsOR3wML0a663lGVBsryfpQ&s=10",
      "iframeHtml": "<iframe src=\"./games/pvz.html\" title=\"Plants vs. Zombies\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/pvz.html",
        "title": "Plants vs. Zombies",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "poppy-playtime",
      "title": "Poppy Playtime",
      "category": "Horror",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Explore the abandoned Playtime Co. toy factory, solve GrabPack puzzles, and evade Huggy Wuggy in Poppy Playtime via now.gg.",
      "tip": "Use headphones and fullscreen mode for the best atmosphere and tight chases.",
      "note": "Launches Poppy Playtime via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fmob-games-studio%2F1293%2Fpoppy-playtime.html",
      "controls": [
        {
          "key": "WASD",
          "action": "Move"
        },
        {
          "key": "Mouse / Tap",
          "action": "Look & Fire GrabPack"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.MOBGames.PoppyMobileChap1/icon/poppy-playtime.png",
      "iframeHtml": "<iframe src=\"./games/poppy-playtime.html\" title=\"Poppy Playtime\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/poppy-playtime.html",
        "title": "Poppy Playtime",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "pou",
      "title": "Pou",
      "category": "Idle",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Feed, clean, customize, and play mini-games with your classic alien virtual pet in Pou via now.gg.",
      "tip": "Try the built-in mini-games to earn quick coins for potions, food, and outfits.",
      "note": "Launches Pou via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fzakeh-limited%2F51060%2Fpou.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Care, Feed & Mini-Games"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub483.app51060/icon/pou.png",
      "iframeHtml": "<iframe src=\"./games/pou.html\" title=\"Pou\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/pou.html",
        "title": "Pou",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "pubg-mobile",
      "title": "PUBG Mobile",
      "category": "Shooter",
      "players": "Multiplayer",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Parachute in, gear up with squadmates, and fight to be the last team standing in PUBG Mobile via now.gg with CloudMoon backup.",
      "tip": "Fullscreen mode gives the cleanest HUD visibility and aiming responsiveness.",
      "note": "Launches PUBG Mobile via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fproxima-beta%2F2609%2Fpubg-mobile-resistance.html",
      "controls": [
        {
          "key": "WASD",
          "action": "Move"
        },
        {
          "key": "Mouse",
          "action": "Aim & Fire"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.tencent.ig/icon/pubg-mobile-resistance.png",
      "iframeHtml": "<iframe src=\"./games/pubg-mobile.html\" title=\"PUBG Mobile\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/pubg-mobile.html",
        "title": "PUBG Mobile",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "race-survival",
      "title": "Race Survival",
      "category": "Racing",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Chaotic hexagonal arena car survival! Drift over collapsing neon tiles, leap wide gaps, and ram rival drivers off the shrinking track to be the last car standing.",
      "tip": "Cars auto-accelerate forward! Steer over collapsing tiles with A / D or Left / Right Arrows, and press Space, W, or Up Arrow to jump gaps and knock rivals off the platform.",
      "note": "Initial Unity WebGL asset merge can take a few moments. Local browser storage saves your unlocked cars.",
      "externalUrl": "./games/race-survival-embed.html",
      "controls": [
        {
          "key": "A / D or Arrows",
          "action": "Steer (Auto-Accelerates)"
        },
        {
          "key": "Space / W / Up",
          "action": "Jump Gaps"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCOdwfVU2Mfjn9AGuFA0UsXuzsV6yAO_z3mxbQhHu2AQ&s=10",
      "iframeHtml": "<iframe src=\"./games/race-survival.html\" title=\"Race Survival\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/race-survival.html",
        "title": "Race Survival",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "rage",
      "title": "Rage",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "portrait",
      "description": "Fast-paced side-scrolling combat and arena action. Chain melee combos, wield weapons, and battle through waves of enemies right in your browser.",
      "tip": "Click inside the stage once loaded to focus keyboard controls. Backups switch automatically if blocked.",
      "note": "Runs via primary embed or Ruffle Flash fallback. Use Fullscreen for crisp arcade framing.",
      "externalUrl": "https://script.google.com/macros/s/AKfycby7rrXQzt_keOnLLpfZ7MmLw_8rkdPd9QOEjzbbVZOcX7IK4T4vE2-UvBk2ho1buZmq/exec",
      "controls": [
        {
          "key": "Arrow Keys",
          "action": "Move & Jump"
        },
        {
          "key": "A / S / D",
          "action": "Attack, Shoot & Combo"
        }
      ],
      "thumbnail": "https://upload.wikimedia.org/wikipedia/en/b/bd/Rage_cover.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
      "iframeHtml": "<iframe src=\"./games/rage.html\" title=\"Rage\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/rage.html",
        "title": "Rage",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "reddit",
      "title": "Reddit",
      "category": "Social",
      "players": "Social App",
      "difficulty": "Proxy Gateway",
      "featured": false,
      "imageFit": "contain",
      "description": "Browse communities, memes, gaming threads, and discussions directly through the web proxy browser.",
      "tip": "Reddit is not hosted natively on now.gg or CloudMoon, so this opens Reddit through the proxy gateway or Proxy Browser Live Viewport.",
      "note": "Automatically falls back to old.reddit.com if the main host is blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fwww.reddit.com%2F",
      "controls": [
        {
          "key": "Scroll",
          "action": "Browse Subreddits"
        },
        {
          "key": "Click / Tap",
          "action": "Open Threads & Comments"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/8FVS0kvM60JwqZWRNzBIlwrZZxJa8vpli8IWaaTo8QXRe1PHmCNJ8UpWoXkGPV3jKEaTY2OVAeYoisOnGJXY=s0-br30",
      "iframeHtml": "<iframe src=\"./games/reddit.html\" title=\"Reddit\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/reddit.html",
        "title": "Reddit",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "retro-bowl",
      "title": "Retro Bowl",
      "category": "Sports",
      "players": "1 Player",
      "difficulty": "Classic",
      "featured": false,
      "imageFit": "contain",
      "description": "Draft star players, manage your franchise roster, and call the shots on the field in the beloved 8-bit American football classic.",
      "tip": "Click and drag backwards with your mouse to aim and throw passes. Use W / S or Up / Down Arrow to juke and A / D or Left / Right to dive.",
      "note": "Your franchise season saves locally in browser storage. Use Open in New Tab inside the launcher if your network blocks embedded pages.",
      "externalUrl": "https://iliill1.github.io/retro/",
      "controls": [
        {
          "key": "Mouse Click & Drag",
          "action": "Snap, Aim & Throw Passes"
        },
        {
          "key": "W / S or Up / Down",
          "action": "Juke Defenders"
        },
        {
          "key": "A / D or Left / Right",
          "action": "Dive Forward"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSvejbURvdMZJl6ohKB_FThA0jIVpxsbIhNUM7OnEJplw&s=10",
      "iframeHtml": "<iframe src=\"./games/retro-bowl.html\" title=\"Retro Bowl\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/retro-bowl.html",
        "title": "Retro Bowl",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "roblox",
      "title": "Roblox",
      "category": "Multiplayer",
      "players": "Online",
      "difficulty": "Sandbox",
      "featured": true,
      "imageFit": "contain",
      "description": "Explore millions of user-created 3D worlds, obbies, roleplay towns, and battle arenas online through our built-in proxy with 2 cloud gateways: CloudMoon or now.gg.",
      "tip": "Choose Play CloudMoon (Proxy) or Play now.gg (Proxy) inside the launcher. Click inside the streamed stage to lock pointer/WASD controls.",
      "note": "Runs strictly through Recess Arcade's rewriting proxy (both CloudMoon and now.gg options) rather than a raw blocked embed. You can also jump straight into the Proxy Browser.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fweb.cloudmoonapp.com%2Fgame%2Fcom.roblox.client%2F",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move Character"
        },
        {
          "key": "Spacebar",
          "action": "Jump"
        },
        {
          "key": "Right Click Drag",
          "action": "Rotate Camera"
        },
        {
          "key": "I / O",
          "action": "Zoom Camera In / Out"
        }
      ],
      "thumbnail": "https://cloudmoon-1305370474.cos.ap-singapore.myqcloud.com/game-icons/com.roblox.client_20261125.webp",
      "iframeHtml": "<iframe src=\"./games/roblox.html\" title=\"Roblox\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/roblox.html",
        "title": "Roblox",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "rooftop-snipers",
      "title": "Rooftop Snipers",
      "category": "Shooter",
      "players": "1-2 Players",
      "difficulty": "Physics Duel",
      "featured": false,
      "imageFit": "cover",
      "description": "Bounce awkwardly across rooftops and knock your opponent off the ledge using wild sniper recoil and flying beach balls.",
      "tip": "Hold shoot to raise your rifle carefully, then release right as the muzzle lines up with your rival.",
      "note": "Routes Rooftop Snipers through the proxy with Poki and CrazyGames mirrors.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fpoki.com%2Fen%2Fg%2Frooftop-snipers",
      "controls": [
        {
          "key": "W / E",
          "action": "Player 1 Jump & Shoot"
        },
        {
          "key": "I / O",
          "action": "Player 2 Jump & Shoot"
        }
      ],
      "thumbnail": "https://imgs.crazygames.com/rooftop-snipers_16x9/20250108040440/rooftop-snipers_16x9-cover?metadata=none&quality=100&width=1200&height=630&fit=crop",
      "iframeHtml": "<iframe src=\"./games/rooftop-snipers.html\" title=\"Rooftop Snipers\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/rooftop-snipers.html",
        "title": "Rooftop Snipers",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "run-3",
      "title": "Run 3",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Endless Tunnel",
      "featured": false,
      "imageFit": "contain",
      "description": "Sprint and rotate gravity through floating space tunnels filled with crumbling tiles, gaps, and unlockable alien characters.",
      "tip": "Instead of jumping over massive gaps, run sideways onto the adjacent wall to flip the tunnel gravity.",
      "note": "Launches Run 3 via now.gg proxy with the official Player 03 beta mirror as backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fplayer-03%2F51626%2Frun-3.html",
      "controls": [
        {
          "key": "Left / Right / A / D",
          "action": "Run & Rotate Tunnel"
        },
        {
          "key": "Space / Up",
          "action": "Jump"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBuUa-KU31jRLnG_0QUXNJj25w7uEowTsHXImoucBHXfH8iqI4hyJNsBE&s=10",
      "iframeHtml": "<iframe src=\"./games/run-3.html\" title=\"Run 3\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/run-3.html",
        "title": "Run 3",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "sandspiel",
      "title": "Sandspiel",
      "category": "Sandbox",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Mix sand, water, fire, acid, plants, and gunpowder in the relaxing falling-sand physics toy Sandspiel via now.gg.",
      "tip": "Pair Water + Plant + Seed to grow forests, then test sparks or lava reactions.",
      "note": "Launches Sandspiel via now.gg proxy with sandspiel.club as a backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fmax-bittker%2F52117%2Fsandspiel.html",
      "controls": [
        {
          "key": "Mouse / Drag",
          "action": "Paint Elements"
        }
      ],
      "thumbnail": "https://cdn.now.gg/now-gg-store/501/com.nowgg.h5.pub501.app52117/52117/assets/en-US/1781187282/ChatGPT_Image_Jun_11,_2026,_07_44_26_PM.png",
      "iframeHtml": "<iframe src=\"./games/sandspiel.html\" title=\"Sandspiel\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/sandspiel.html",
        "title": "Sandspiel",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "shell-shockers",
      "title": "Shell Shockers",
      "category": "Shooter",
      "players": "Multiplayer",
      "difficulty": "Egg FPS",
      "featured": false,
      "imageFit": "contain",
      "description": "Battle online as an armed egg in Free For All, Teams, or Captula the Spatula across vibrant browser FPS arenas.",
      "tip": "Keep strafing around corners and pick the Crackshot or Scrambler class to match your map range.",
      "note": "Primary runs via now.gg proxy with automatic shellshock.io fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fblue-wizard-digital%2F51615%2Fshell-shockers.html",
      "controls": [
        {
          "key": "WASD / Space",
          "action": "Move & Jump"
        },
        {
          "key": "Mouse / R / E",
          "action": "Shoot, Reload & Swap Weapon"
        }
      ],
      "thumbnail": "https://imgs.crazygames.com/shellshockersio_1x1/20261109184758/shellshockersio_1x1-cover.png?format=auto&quality=70&metadata=none",
      "iframeHtml": "<iframe src=\"./games/shell-shockers.html\" title=\"Shell Shockers\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/shell-shockers.html",
        "title": "Shell Shockers",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "shotgun-vs-zombies",
      "title": "Shotgun vs Zombies",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Blast relentless waves of falling undead and gun-toting zombies, collect coins, and upgrade your shotgun to maximum firepower.",
      "tip": "Move with W A S D or Arrow Keys, jump with Spacebar, and fire your shotgun with X or L. Press P to pause, M to mute, and Q to toggle quality.",
      "note": "Runs via Ruffle Flash emulation inside your browser. Click inside the stage once loaded to focus keyboard input.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbyavYB2y3KweGe6JcV_EuHH4fU_MDigfEkIFrrWoZcS8rgqb2VJEY6kcB9T1IwCLJ3z/exec",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move Hero"
        },
        {
          "key": "X / L",
          "action": "Fire Shotgun"
        },
        {
          "key": "Space",
          "action": "Jump"
        },
        {
          "key": "P / M / Q",
          "action": "Pause, Mute & Quality"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQMMy5NaNWf_H6A7uFYvgNJWozsI8IrVy3gGOdc1tuRsYuyVS3ePGFcM2w&s=10",
      "iframeHtml": "<iframe src=\"./games/shotgun-vs-zombies.html\" title=\"Shotgun vs Zombies\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/shotgun-vs-zombies.html",
        "title": "Shotgun vs Zombies",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "slope",
      "title": "Slope",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Challenging",
      "featured": false,
      "imageFit": "contain",
      "description": "Endless high-speed neon 3D ball runner. Steer across steep suspended platforms, weave around red hazard blocks, and survive as gravity accelerates.",
      "tip": "Steer the neon ball with A / D, Left / Right Arrows, or Q / E while avoiding red blocks, steep drops, and tunnel edges.",
      "note": "Runs clean and ad-free via standalone Unity WebGL. Click inside the stage once loaded to focus keyboard steering.",
      "externalUrl": "./games/slope-embed.html",
      "controls": [
        {
          "key": "A / D or Left / Right",
          "action": "Steer Ball"
        },
        {
          "key": "Q / E",
          "action": "Alternate Steer"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/Ev5gkPTONr-1k1r7erT0iiW-pUZoGUH_6FVQdD91e9ghSAqZRMTaFVGQW5Z6PLOfFgxZnJhdEBE2z-TgfZ1bsg",
      "iframeHtml": "<iframe src=\"./games/slope.html\" title=\"Slope\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/slope.html",
        "title": "Slope",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "slope-2",
      "title": "Slope 2",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Challenging",
      "featured": false,
      "imageFit": "contain",
      "description": "Faster neon downhill sequel with speed pads, tighter tunnels, and unpredictable multi-lane obstacle patterns as your score climbs.",
      "tip": "Steer left and right with A / D, Left / Right Arrows, or Q / E while threading narrow ramps and dodging red obstacles.",
      "note": "Loads the full game canvas directly with side banner ads removed. Click inside once loaded to focus steering keys.",
      "externalUrl": "https://bestofgooglesites.com/games/slope-2/index.html",
      "controls": [
        {
          "key": "A / D or Left / Right",
          "action": "Steer Ball"
        },
        {
          "key": "Q / E",
          "action": "Alternate Steer"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJ2mRrIFMuNzGYiwEXZ_50MEuPS8BcvJhNCHWGSJ4gFg&s",
      "iframeHtml": "<iframe src=\"./games/slope-2.html\" title=\"Slope 2\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/slope-2.html",
        "title": "Slope 2",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "smash-karts",
      "title": "Smash Karts",
      "category": "Racing",
      "players": "Multiplayer",
      "difficulty": "Kart Battle",
      "featured": false,
      "imageFit": "contain",
      "description": "Race 3D karts through chaotic arenas, grab rockets and machine guns from mystery boxes, and blast rival drivers off the map.",
      "tip": "Drift tightly around corners to grab item boxes first and save Spacebar rockets for close ambushes.",
      "note": "Primary runs via now.gg proxy with automatic smashkarts.io fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Ftall-team%2F51304%2Fsmash-karts.html",
      "controls": [
        {
          "key": "WASD / Arrows",
          "action": "Drive & Steer"
        },
        {
          "key": "Space",
          "action": "Fire Weapon"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYx6OsRNzK5ohK1uZJBnMDWrC2_f9-kIIeYG3hTxU9mw&s=10",
      "iframeHtml": "<iframe src=\"./games/smash-karts.html\" title=\"Smash Karts\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/smash-karts.html",
        "title": "Smash Karts",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "snapchat",
      "title": "Snapchat",
      "category": "Social",
      "players": "Social App",
      "difficulty": "Proxy Gateway",
      "featured": false,
      "imageFit": "contain",
      "description": "Chat with friends, check Stories, and send Snaps on desktop or mobile via Snapchat Web through the proxy gateway.",
      "tip": "now.gg’s old Snapchat link redirects to Aptoide, so this routes to Snapchat Web via the proxy gateway and Proxy Browser.",
      "note": "Launches web.snapchat.com via proxy; on static hosts it opens seamlessly in the Live Viewport Proxy Browser.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fweb.snapchat.com%2F",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Chat & View Stories"
        },
        {
          "key": "Keyboard",
          "action": "Send Messages"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/pcsb/AEecphatba67TG6R9zz09NhNZYaAV7jg38VqeYBg6Rnp0LpyVzr27DgoU3Sdle99_8Od_g6hxRkO9bvW5PkzPjeWKU6Gh6CaOGL1=s0-br30",
      "iframeHtml": "<iframe src=\"./games/snapchat.html\" title=\"Snapchat\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/snapchat.html",
        "title": "Snapchat",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "snow-rider-3d",
      "title": "Snow Rider 3D",
      "category": "Racing",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Endless first-person downhill sledding! Carve past pine trees, jump wide mountain chasms, dodge giant snowballs, and collect presents to unlock new sleds.",
      "tip": "Click inside the slope once loaded, then steer with A / D or Left / Right Arrows and press W, Up Arrow, or Space to jump over obstacles.",
      "note": "Initial Unity WebGL download can take a few moments on first boot. Use Fullscreen or Open in New Tab for maximum visibility.",
      "externalUrl": "./games/snow-rider-3d-embed.html",
      "controls": [
        {
          "key": "A / D or Left / Right",
          "action": "Steer Sled"
        },
        {
          "key": "W / Up / Space",
          "action": "Jump Obstacles"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTmjAFOUhNbrgvp88XTuh75OhE3-VxbbiI5lxcMO2y9WPsPqCNOTzV2ooB1&s=10",
      "iframeHtml": "<iframe src=\"./games/snow-rider-3d.html\" title=\"Snow Rider 3D\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/snow-rider-3d.html",
        "title": "Snow Rider 3D",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "soccer-bros",
      "title": "Soccer Bros",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Fast 1v1 arcade soccer with outrageous special kicks, slide tackles, and unlockable players across tournament and local 2-player modes.",
      "tip": "Solo: Move with W A S D or Arrows and kick/tackle with Space, G, X, or L. 2P: P1 uses W A S D + G and P2 uses Arrows + L.",
      "note": "Click inside the pitch once loaded so keyboard controls respond immediately during kickoff.",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move & Aim Kick (1P)"
        },
        {
          "key": "Space / G / X / L",
          "action": "Shoot & Slide Tackle (1P)"
        },
        {
          "key": "W A S D + G",
          "action": "Player 1 Controls (2P)"
        },
        {
          "key": "Arrows + L",
          "action": "Player 2 Controls (2P)"
        }
      ],
      "thumbnail": "https://imgs.crazygames.com/soccer-bros_16x9/20240109055124/soccer-bros_16x9-cover?metadata=none&quality=60&width=216&height=120&fit=crop",
      "iframeHtml": "<iframe src=\"./games/soccer-bros.html\" title=\"Soccer Bros\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/soccer-bros.html",
        "title": "Soccer Bros",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "soccer-bros-2",
      "title": "Soccer Bros 2",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Updated arcade soccer showdown featuring smart controls, refined power shots, new bros, and local 2-player or tournament rivalries.",
      "tip": "Solo: Move with W A S D or Arrows and kick/tackle with Space, G, X, or Ctrl. 2P: P1 uses W A S D + G and P2 uses Arrows + L.",
      "note": "Click inside the pitch once loaded to focus keyboard input. Backups switch automatically if blocked.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbzJruTGh_Oshcl2QNEwssELhR8475WPK2sVnlDKDNh_mF-NK5s12T4KVgacpMrKGMym/exec",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move & Aim Kick (1P)"
        },
        {
          "key": "Space / G / X / Ctrl",
          "action": "Shoot & Slide Tackle (1P)"
        },
        {
          "key": "W A S D + G",
          "action": "Player 1 Controls (2P)"
        },
        {
          "key": "Arrows + L",
          "action": "Player 2 Controls (2P)"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7VOE5yUZbNAHNC7J9FRGy4RQxWwqOLG8g0AvG_qetqw&s",
      "iframeHtml": "<iframe src=\"./games/soccer-bros-2.html\" title=\"Soccer Bros 2\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/soccer-bros-2.html",
        "title": "Soccer Bros 2",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "soccer-legends",
      "title": "Soccer Legends",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "High-energy 1v1 and 2v2 arcade tournament soccer featuring legendary stars, sliding tackles, and explosive supershots.",
      "tip": "In 1P mode, move with W A S D or Arrows, kick with X / L, and trigger Supershot with Z / K. In 2P mode, P1 uses W A S D + B / V and P2 uses Arrows + L / K.",
      "note": "If the primary source is blocked or slow, If the primary source is blocked, a backup switches in automatically.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbxbVxOE-C5PZqXlTXI9Ydg5iR67Rq0MbbKCb_QqmmvVc3xoKWN54tFBGzD8ew-nnMqH/exec",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move, Jump & Slide (1P)"
        },
        {
          "key": "X / L",
          "action": "Kick / Shoot (1P)"
        },
        {
          "key": "Z / K",
          "action": "Supershot (1P)"
        },
        {
          "key": "W A S D + B / V",
          "action": "Player 1 Controls (2P)"
        },
        {
          "key": "Arrows + L / K",
          "action": "Player 2 Controls (2P)"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnQlspPI1DC6ss5ltcGMeC858FwWDZTbjnzgaH4u_ZfA9AN4vJbQPf8oE&s=10",
      "iframeHtml": "<iframe src=\"./games/soccer-legends.html\" title=\"Soccer Legends\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/soccer-legends.html",
        "title": "Soccer Legends",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "soccer-random",
      "title": "Soccer Random",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Chaotic one-button ragdoll physics soccer across shifting fields, weather, and ball types. Score five goals first solo or with a friend.",
      "tip": "Click inside the game once it opens to focus keyboard controls. Player 1 uses W and Player 2 uses Up Arrow.",
      "note": "If the primary source is slow on your network, If the primary source is blocked, a backup switches in automatically.",
      "controls": [
        {
          "key": "W",
          "action": "Player 1 jump & kick"
        },
        {
          "key": "Up Arrow",
          "action": "Player 2 jump & kick"
        },
        {
          "key": "Click / Tap",
          "action": "Single-button action"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/vKbiFxhSu9_S17z5cK1BaVTiEFGV1X4sSzNphcE3JG3OIn-7_MxxRt6ijnlnMqJZ41vIlywX4HyHFUOzPlgchA=w526-h296-rw",
      "iframeHtml": "<iframe src=\"./games/soccer-random.html\" title=\"Soccer Random\" allow=\"fullscreen; autoplay; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/soccer-random.html",
        "title": "Soccer Random",
        "allow": "fullscreen; autoplay; encrypted-media"
      }
    },
    {
      "id": "solar-smash",
      "title": "Solar Smash",
      "category": "Sandbox",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Test meteors, lasers, black holes, and alien fleets on destructible 3D planets in Solar Smash via now.gg.",
      "tip": "Drag outside the planet to rotate your camera angle before aiming weapons.",
      "note": "Launches Solar Smash via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fparadyme-games%2F2629%2Fsolar-smash.html",
      "controls": [
        {
          "key": "Click / Tap",
          "action": "Fire Weapon"
        },
        {
          "key": "Drag",
          "action": "Rotate Planet"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.paradyme.solarsmash/icon/solar-smash.png",
      "iframeHtml": "<iframe src=\"./games/solar-smash.html\" title=\"Solar Smash\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/solar-smash.html",
        "title": "Solar Smash",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "speed-per-click",
      "title": "Speed Per Click",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Click and tap to gain massive running speed every second! Dash across sprawling obby obstacle courses, hatch multipliers, and blast through milestone gates.",
      "tip": "Click inside the obby stage to lock cursor movement. Walk with WASD, jump with Space, and tap Left Click to stack speed.",
      "note": "Initial Unity WebGL download can take a few moments on first boot. Use Fullscreen for smooth cursor capture.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Left Click",
          "action": "Gain Speed"
        },
        {
          "key": "Space",
          "action": "Jump"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQhtl10NLd_f9btPZ3PoPi8gpK1sXdlr9KBKwYugOF4w&s",
      "iframeHtml": "<iframe src=\"./games/speed-per-click.html\" title=\"Speed Per Click\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/speed-per-click.html",
        "title": "Speed Per Click",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "spotify",
      "title": "Spotify",
      "category": "Social",
      "players": "Social App",
      "difficulty": "CloudMoon",
      "featured": false,
      "imageFit": "contain",
      "description": "Stream playlists, albums, and podcasts via CloudMoon cloud streaming or open Spotify Web Player through the proxy backup.",
      "tip": "Spotify is hosted on CloudMoon (not now.gg). If you want direct audio playback without stream lag, try the Web Player backup.",
      "note": "Launches Spotify via CloudMoon (com.spotify.music) with open.spotify.com as a proxied backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fweb.cloudmoonapp.com%2Fgame%2Fcom.spotify.music%2F",
      "controls": [
        {
          "key": "Click / Tap",
          "action": "Play Songs & Playlists"
        },
        {
          "key": "Search",
          "action": "Find Artists & Podcasts"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/IzQgYCcnCFCD08GR-3bdtcT8xzOvrNkC84avGT5CwTX2VIqmTmKKJcP_Cd4JoBOdmCMlTndlOzV6hrthg2fOWA=w240-h480-rw",
      "iframeHtml": "<iframe src=\"./games/spotify.html\" title=\"Spotify\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/spotify.html",
        "title": "Spotify",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "squid-game",
      "title": "Squid Game",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "cover",
      "description": "Survive high-stakes survival trials inspired by the hit series. Dash and freeze in Red Light, Green Light, cross perilous arenas, and outlast every round.",
      "tip": "Move with W A S D or Arrow Keys, freeze immediately during Red Light, and click inside the stage to capture mouse/camera controls.",
      "note": "Backups switch automatically if the primary source is blocked.",
      "externalUrl": "https://cdn.jsdelivr.net/gh/jurye45/controller@9dc053859b035b5987d97c84929e080d6ea17672/src/decorators/class/sg.svg",
      "controls": [
        {
          "key": "W A S D / Arrows",
          "action": "Move"
        },
        {
          "key": "Mouse / Left Click",
          "action": "Look & Interact"
        },
        {
          "key": "Space",
          "action": "Jump"
        },
        {
          "key": "Shift",
          "action": "Sprint"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSAWY6dVGkDx6klwJJViGsyXg-EurcssIiQoMDQDRZOEQ&s=10",
      "iframeHtml": "<iframe src=\"./games/squid-game.html\" title=\"Squid Game\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/squid-game.html",
        "title": "Squid Game",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "steal-a-brainrot",
      "title": "Steal a Brainrot",
      "category": "Action",
      "players": "Multiplayer",
      "difficulty": "Competitive",
      "featured": false,
      "imageFit": "contain",
      "description": "Collect bizarre Brainrot characters to generate income, lock down your vault against thieves, and sprint into rival bases to swipe rare loot.",
      "tip": "Click inside the arena to lock camera controls. Look with Mouse, move with WASD, jump with Space, Left Click to swing/defend, and press E to buy, lock bases, or steal Brainrots.",
      "note": "Initial Unity WebGL download (~7.7 MB) takes a few moments; wait briefly while the progress bar completes.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Mouse",
          "action": "Look around"
        },
        {
          "key": "Left Click",
          "action": "Swing / Defend"
        },
        {
          "key": "E",
          "action": "Steal / Buy / Lock Base"
        },
        {
          "key": "Space",
          "action": "Jump"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThF8KGKSvisrXFZzt9doexyzcSqL0YNCB8ylJt-nRFPA&s",
      "iframeHtml": "<iframe src=\"./games/steal-a-brainrot.html\" title=\"Steal a Brainrot\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/steal-a-brainrot.html",
        "title": "Steal a Brainrot",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "stickman-swing",
      "title": "Stickman Swing",
      "category": "Arcade",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Grapple pegs, build momentum, and launch across obstacle courses to reach the finish line in Stickman Swing via now.gg.",
      "tip": "Release slightly before the bottom of an arc for long flat forward jumps.",
      "note": "Launches Stickman Swing via now.gg proxy.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fmarketjs%2F51006%2Fstickman-swing.html",
      "controls": [
        {
          "key": "Click / Hold Space",
          "action": "Grapple & Swing"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.nowgg.h5.pub474.app51006/icon/stickman-swing.png",
      "iframeHtml": "<iframe src=\"./games/stickman-swing.html\" title=\"Stickman Swing\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/stickman-swing.html",
        "title": "Stickman Swing",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "stumble-guys",
      "title": "Stumble Guys",
      "category": "Action",
      "players": "Multiplayer",
      "difficulty": "Party Royale",
      "featured": false,
      "imageFit": "contain",
      "description": "Sprint, stumble, and dive past 31 rival players through spinning obstacle courses to claim the party royale crown.",
      "tip": "Jump-dive across wide gaps to gain extra distance and recover faster from bumpers.",
      "note": "Streams Stumble Guys via the CloudMoon cloud proxy. Automatically routes into Live Viewport on static hosts.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fweb.cloudmoonapp.com%2Fgame%2Fcom.kitkagames.fallbuddies%2F",
      "controls": [
        {
          "key": "WASD / Joystick",
          "action": "Move"
        },
        {
          "key": "Space",
          "action": "Jump & Double-Tap Dive"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYrm44XbxdXiv6vuho-VWMlsHTqd2X2i5w-ZDnyq1SQw&s",
      "iframeHtml": "<iframe src=\"./games/stumble-guys.html\" title=\"Stumble Guys\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/stumble-guys.html",
        "title": "Stumble Guys",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "subway-surfers",
      "title": "Subway Surfers",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Endless Runner",
      "featured": false,
      "imageFit": "contain",
      "description": "Dash between subway tracks, dodge oncoming trains, surf on hoverboards, and collect coins across the classic endless runner.",
      "tip": "Double-tap to activate a hoverboard whenever speeds climb—it saves you from one crash without ending the run.",
      "note": "Launches Subway Surfers via CloudMoon cloud proxy with automatic Poki fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fweb.cloudmoonapp.com%2Fgame%2Fcom.kiloo.subwaysurf%2F",
      "controls": [
        {
          "key": "Arrow Keys / WASD",
          "action": "Switch Lane, Jump & Roll"
        },
        {
          "key": "Space",
          "action": "Activate Hoverboard"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBnEffVMkb9fveFX1bKaBcgZT5WkxlM-BKs--uwRLtES_ydIQahfeEmmU&s=10",
      "iframeHtml": "<iframe src=\"./games/subway-surfers.html\" title=\"Subway Surfers\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/subway-surfers.html",
        "title": "Subway Surfers",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "super-mario-63",
      "title": "Super Mario 63",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Classic",
      "featured": false,
      "imageFit": "cover",
      "description": "Classic 2D fan-made homage blending Super Mario 64 castle courses with Sunshine's F.L.U.D.D. jetpack. Collect Shine Sprites and Star Coins across dozens of levels.",
      "tip": "Move and jump with Arrow Keys, spin attack or talk with Z, spray F.L.U.D.D. with X, cycle nozzles with C, ground-pound in mid-air with Shift or Down, and pause with P.",
      "note": "Runs via Ruffle Flash emulation.Click inside the stage once loaded to capture keyboard input. Backups switch automatically if blocked.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbykIFcYFA8WxdBm-mCJduEUO5wxLr7NgRx7nsPX8xPd9Rkoz-sfS3n9vu4HFOpB8lf3HA/exec",
      "controls": [
        {
          "key": "Arrow Keys",
          "action": "Move, Jump & Crouch"
        },
        {
          "key": "Z",
          "action": "Spin Attack / Read Signs"
        },
        {
          "key": "X / C",
          "action": "Use F.L.U.D.D. / Switch Nozzle"
        },
        {
          "key": "Shift / Down (Air)",
          "action": "Ground Pound"
        },
        {
          "key": "P",
          "action": "Pause"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTT-Pfrnq1cORGgvmxSPC-kP2FdRBNgbNwROBr6vQy6BA&s=10",
      "iframeHtml": "<iframe src=\"./games/super-mario-63.html\" title=\"Super Mario 63\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/super-mario-63.html",
        "title": "Super Mario 63",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "super-mario-64",
      "title": "Super Mario 64",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Classic",
      "featured": false,
      "imageFit": "cover",
      "description": "Full browser port of the iconic 3D platformer. Explore Princess Peach's Castle, leap through magical paintings, master triple jumps, and recover 120 Power Stars.",
      "tip": "Move Mario with Arrow Keys, jump with X / L, punch or dive with C / Comma, crouch or ground-pound with Space / K, center camera with Shift, and pause with Enter.",
      "note": "Initial WebAssembly boot takes a few moments. Use Open in New Tab if your network restricts Apps Script frames.",
      "externalUrl": "https://script.google.com/macros/s/AKfycbyB8Cg09IyL5iA01VRMcp6GXWBsHJDyytzuovDyiHdgIUmtHuNM7x27VlBnJjYt26F-/exec",
      "controls": [
        {
          "key": "Arrow Keys",
          "action": "Move Mario"
        },
        {
          "key": "X / L",
          "action": "Jump (A Button)"
        },
        {
          "key": "C / ,",
          "action": "Punch & Dive (B Button)"
        },
        {
          "key": "Space / K",
          "action": "Crouch & Ground Pound (Z)"
        },
        {
          "key": "Shift",
          "action": "Center Camera (R Button)"
        },
        {
          "key": "Enter",
          "action": "Start / Pause"
        }
      ],
      "thumbnail": "https://upload.wikimedia.org/wikipedia/en/e/e9/Super_Mario_64.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
      "iframeHtml": "<iframe src=\"./games/super-mario-64.html\" title=\"Super Mario 64\" allow=\"fullscreen; autoplay; encrypted-media; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/super-mario-64.html",
        "title": "Super Mario 64",
        "allow": "fullscreen; autoplay; encrypted-media; gamepad"
      }
    },
    {
      "id": "temple-run-2",
      "title": "Temple Run 2",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Endless Runner",
      "featured": false,
      "imageFit": "contain",
      "description": "Escape the temple guardian along crumbling cliffs, zip lines, mines, and fiery obstacles in the iconic endless chase.",
      "tip": "Swipe early before sharp turns and tilt carefully along narrow mine tracks to grab coin streams.",
      "note": "Routes Temple Run 2 through the proxy with Poki and CrazyGames mirrors.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fpoki.com%2Fen%2Fg%2Ftemple-run-2",
      "controls": [
        {
          "key": "Arrow Keys / WASD",
          "action": "Turn, Jump & Slide"
        },
        {
          "key": "Space",
          "action": "Activate Power-Up"
        }
      ],
      "thumbnail": "https://childrenandmedia.org.au/assets/images/app-reviews/Temple_Run2.png",
      "iframeHtml": "<iframe src=\"./games/temple-run-2.html\" title=\"Temple Run 2\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/temple-run-2.html",
        "title": "Temple Run 2",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "temu",
      "title": "Temu",
      "category": "Social",
      "players": "Shopping App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Browse deals, categories, and trending items in Temu via now.gg cloud streaming.",
      "tip": "Use the scroll wheel or drag inside the screen to browse product listings.",
      "note": "Launches Temu via now.gg proxy with temu.com as a backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Ftemu%2F2618%2Ftemu-shop-like-a-billionaire.html",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Browse & Search"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.einnovation.temu/icon/temu-shop-like-a-billionaire.png",
      "iframeHtml": "<iframe src=\"./games/temu.html\" title=\"Temu\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/temu.html",
        "title": "Temu",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; pointer-lock; gamepad"
      }
    },
    {
      "id": "the-man-from-the-window",
      "title": "The Man From The Window",
      "category": "Horror",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "contain",
      "description": "Return home on a stormy night with Mama Rabbit and Junior, solve quick household clues, lock every entry, and find a safe hiding spot before The Man From The Window gets inside.",
      "tip": "Move with WASD, hold Shift to run, press Left Click or E to interact and hide, and move the Mouse (or hold Click + Drag) to look around.",
      "note": "Downloads the standalone Unity WebGL horror build directly inside the launcher. Wait a moment during the initial load.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Mouse / Hold Click + Drag",
          "action": "Look around"
        },
        {
          "key": "Left Click / E",
          "action": "Interact, Pick Up & Hide"
        },
        {
          "key": "Shift",
          "action": "Run"
        },
        {
          "key": "Esc",
          "action": "Pause / Release Cursor"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcbRHdDALf4xWVfiOuse5v5UBnKSG_M7dgXSvc9Zoxmg&s=10",
      "iframeHtml": "<iframe src=\"./games/the-man-from-the-window.html\" title=\"The Man From The Window\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/the-man-from-the-window.html",
        "title": "The Man From The Window",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "tiktok",
      "title": "TikTok",
      "category": "Social",
      "players": "Social App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Watch trending short videos, browse your For You feed, and explore creators through now.gg cloud streaming with a CloudMoon backup.",
      "tip": "Swipe up or use the Down Arrow key to move to the next video once the stream loads.",
      "note": "Launches TikTok via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Ftiktok%2F4478%2Ftiktok.html",
      "controls": [
        {
          "key": "Swipe / Arrow Down",
          "action": "Next Video"
        },
        {
          "key": "Click / Tap",
          "action": "Pause, Like & Comments"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/2o7iuqPe-0msP3DvNhzoOgNo4eZ6GkL_RtGVeKyBn5UBQAW5cw-GW5V3wDOHB1yTQuqWzrFLFOv2u4_5ea1uhg=w240-h480-rw",
      "iframeHtml": "<iframe src=\"./games/tiktok.html\" title=\"TikTok\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/tiktok.html",
        "title": "TikTok",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "time-shooter-2",
      "title": "Time Shooter 2",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "cover",
      "description": "Stylish slow-motion tactical first-person shooter where time advances only when you move. Plan every shot, snatch flying weapons, and shatter enemy squads.",
      "tip": "Time freezes while you stand still! Move with WASD, Left Click to shoot or grab weapons, and Right Click to throw guns or break shields.",
      "note": "Downloads the standalone Unity WebGL bundle directly inside the stage; click inside to capture mouse look.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move (Advances Time)"
        },
        {
          "key": "Left Click",
          "action": "Shoot / Pick Up Weapon"
        },
        {
          "key": "Right Click / R",
          "action": "Throw Weapon"
        },
        {
          "key": "Space",
          "action": "Jump"
        }
      ],
      "thumbnail": "https://imgs.crazygames.com/time-shooter-2_16x9/20241113040556/time-shooter-2_16x9-cover?metadata=none&quality=100&width=1200&height=630&fit=crop",
      "iframeHtml": "<iframe src=\"./games/time-shooter-2.html\" title=\"Time Shooter 2\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/time-shooter-2.html",
        "title": "Time Shooter 2",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "time-shooter-3",
      "title": "Time Shooter 3",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Competitive",
      "featured": false,
      "imageFit": "cover",
      "description": "SWAT slow-motion sequel featuring hostage rescues, battering rams, riot shields, and laser-timed tactical breaches across destructible rooms.",
      "tip": "Move with WASD to advance time, Left Click to fire or pick up weapons, Right Click to throw gear, and F to break riot shields or breach doors.",
      "note": "Downloads the standalone Unity WebGL SWAT bundle directly inside the launcher. Click inside to lock mouse look.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move (Advances Time)"
        },
        {
          "key": "Left Click",
          "action": "Shoot / Pick Up Weapon"
        },
        {
          "key": "Right Click",
          "action": "Throw Weapon / Shield"
        },
        {
          "key": "F",
          "action": "Break Shield / Kick"
        }
      ],
      "thumbnail": "https://imgs.crazygames.com/time-shooter-3-swat_16x9/20241113103402/time-shooter-3-swat_16x9-cover?metadata=none&quality=100&width=1200&height=630&fit=crop",
      "iframeHtml": "<iframe src=\"./games/time-shooter-3.html\" title=\"Time Shooter 3\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/time-shooter-3.html",
        "title": "Time Shooter 3",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "twitch",
      "title": "Twitch",
      "category": "Social",
      "players": "Social App",
      "difficulty": "Proxy Gateway",
      "featured": false,
      "imageFit": "contain",
      "description": "Watch live gaming streams, esports tournaments, and creators with chat via the proxy browser gateway.",
      "tip": "Twitch is not hosted natively on now.gg or CloudMoon, so this opens the mobile/desktop web player through the proxy gateway.",
      "note": "Automatically falls back to m.twitch.tv if the main host is blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fwww.twitch.tv%2F",
      "controls": [
        {
          "key": "Mouse / Tap",
          "action": "Pick Streams & Categories"
        },
        {
          "key": "Keyboard",
          "action": "Chat in Live Channels"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/ii5k3zcHiswGTgLkaQJDUm_nVBR_mo8u_M2M7oPWYuQWm8aviaSLd_ldf8PO_U1-lOdVLzZ6DARs_UxMG9sL=s0-br30",
      "iframeHtml": "<iframe src=\"./games/twitch.html\" title=\"Twitch\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/twitch.html",
        "title": "Twitch",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "twitter-x",
      "title": "Twitter (X)",
      "category": "Social",
      "players": "Social App",
      "difficulty": "Proxy Gateway",
      "featured": false,
      "imageFit": "contain",
      "description": "Check trending posts, live news, sports updates, and replies on Twitter (X) through the proxy gateway.",
      "tip": "Neither now.gg nor CloudMoon hosts Twitter/X natively, so this routes directly to x.com through the Proxy Browser.",
      "note": "Automatically falls back to mobile.x.com if the main host is blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fx.com%2F",
      "controls": [
        {
          "key": "Scroll / Swipe",
          "action": "Browse Timeline & Trends"
        },
        {
          "key": "Click / Tap",
          "action": "Open Replies & Media"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/IsLsCD4eLC2CYvlkgTI6Z5TROj0BJIBgUF7BZ5eliTzyyTjqG_mbofeG4kw2s7oG_JZMSi5ErLz_qsDi169C8w=s0-br30",
      "iframeHtml": "<iframe src=\"./games/twitter-x.html\" title=\"Twitter (X)\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/twitter-x.html",
        "title": "Twitter (X)",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "volley-random",
      "title": "Volley Random",
      "category": "Sports",
      "players": "1-2 Players",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "Ragdoll physics volleyball with shifting courts, weather conditions, and surprise ball types. Time your jumps and spikes to reach five points first.",
      "tip": "Click inside the court once it opens to focus keyboard controls. Player 1 uses W and Player 2 uses Up Arrow.",
      "note": "If the primary source is slow on your network, If the primary source is blocked, a backup switches in automatically.",
      "controls": [
        {
          "key": "W",
          "action": "Player 1 jump & spike"
        },
        {
          "key": "Up Arrow",
          "action": "Player 2 jump & spike"
        },
        {
          "key": "Click / Tap",
          "action": "Single-button action"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT10H-EkYFZYMoHkCcmBPLBaT692DCqM5fpssq9-xWNRj3DKf9_m9o8WMI&s=10",
      "iframeHtml": "<iframe src=\"./games/volley-random.html\" title=\"Volley Random\" allow=\"fullscreen; autoplay; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/volley-random.html",
        "title": "Volley Random",
        "allow": "fullscreen; autoplay; encrypted-media"
      }
    },
    {
      "id": "wbwwb",
      "title": "WBWWB",
      "category": "Arcade",
      "players": "1 Player",
      "difficulty": "Classic",
      "featured": false,
      "imageFit": "contain",
      "description": "We Become What We Behold—a sharp five-minute interactive story about news cycles, viral headlines, and how what we photograph shapes the crowd.",
      "tip": "Move the camera viewfinder with your mouse and Left Click to snap photos of moments happening around the plaza.",
      "note": "Runs cleanly inside the browser frame. Use Open in New Tab inside the launcher if your network blocks Apps Script frames.",
      "externalUrl": "https://script.google.com/macros/s/AKfycby24ki9QL-NjtYSUGJ0LDFgOMLRD1aGOJmHkNa6zo1Yes4Z5pvdoaM4C6XAIoAwv8GUBQ/exec",
      "controls": [
        {
          "key": "Mouse Move",
          "action": "Aim camera viewfinder"
        },
        {
          "key": "Left Click",
          "action": "Capture headline photo"
        }
      ],
      "thumbnail": "https://img.poki-cdn.com/cdn-cgi/image/q=78,scq=50,width=314,height=314,fit=cover,f=auto/a0929e5428c5af2666c9eeb3a0441d4c/we-become-what-we-behold-logo.png",
      "iframeHtml": "<iframe src=\"./games/wbwwb.html\" title=\"WBWWB\" allow=\"fullscreen; autoplay; encrypted-media\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/wbwwb.html",
        "title": "WBWWB",
        "allow": "fullscreen; autoplay; encrypted-media"
      }
    },
    {
      "id": "whatsapp",
      "title": "WhatsApp",
      "category": "Social",
      "players": "Social App",
      "difficulty": "CloudMoon",
      "featured": false,
      "imageFit": "contain",
      "description": "Message friends and keep up with group chats through CloudMoon cloud streaming or WhatsApp Web via the proxy backup.",
      "tip": "WhatsApp is hosted on CloudMoon (not now.gg). Try the WhatsApp Web backup if you prefer scanning a QR code in-browser.",
      "note": "Launches WhatsApp via CloudMoon (com.whatsapp) with web.whatsapp.com as a proxied backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fweb.cloudmoonapp.com%2Fgame%2Fcom.whatsapp%2F",
      "controls": [
        {
          "key": "Click / Tap",
          "action": "Open Chats & Groups"
        },
        {
          "key": "Keyboard",
          "action": "Type Messages"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/Gqxk4T0uZsDwFp07DE-508hkyvcNmgFuRwPiwTEfF7D7OzGv1FdHDzEyMxNsSBZLOJlGpe3ULvVM2RgrRAlBqA=w240-h480-rw",
      "iframeHtml": "<iframe src=\"./games/whatsapp.html\" title=\"WhatsApp\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/whatsapp.html",
        "title": "WhatsApp",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "worldbox",
      "title": "WorldBox",
      "category": "Sandbox",
      "players": "Single Player",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Build civilizations, shape continents, spawn creatures, and unleash disasters in WorldBox via now.gg with CloudMoon backup.",
      "tip": "Use the bottom tool tabs to toggle speeds, brushes, and kingdoms.",
      "note": "Launches WorldBox via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fmaxim-karpenko%2F1658%2Fworldbox.html",
      "controls": [
        {
          "key": "Mouse / Drag",
          "action": "Paint Terrain & Spawn"
        },
        {
          "key": "Scroll",
          "action": "Zoom In / Out"
        }
      ],
      "thumbnail": "https://cdn.now.gg/apps-content/com.mkarpenko.worldbox/icon/worldbox-sandbox-god-simulator.png",
      "iframeHtml": "<iframe src=\"./games/worldbox.html\" title=\"WorldBox\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/worldbox.html",
        "title": "WorldBox",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "worldguessr",
      "title": "WorldGuessr",
      "category": "Puzzle",
      "players": "1+ Players",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Explore free street views around the globe and drop your pin as close to the real location as possible in WorldGuessr via now.gg.",
      "tip": "Look for road lines, script styles, utility poles, and driving side to narrow down the country.",
      "note": "Launches WorldGuessr via now.gg proxy with worldguessr.com as a backup.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fcodergautam%2F52095%2Fworld-guessr.html",
      "controls": [
        {
          "key": "Mouse / Drag",
          "action": "Pan View & Drop Pin"
        }
      ],
      "thumbnail": "https://cdn.now.gg/now-gg-store/501/com.nowgg.h5.pub501.app52095/52095/assets/en-US/1779115952/ChatGPT_Image_May_18,_2026,_08_21_59_PM.png",
      "iframeHtml": "<iframe src=\"./games/worldguessr.html\" title=\"WorldGuessr\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/worldguessr.html",
        "title": "WorldGuessr",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "youtube",
      "title": "YouTube",
      "category": "Social",
      "players": "Social App",
      "difficulty": "now.gg Cloud",
      "featured": false,
      "imageFit": "contain",
      "description": "Watch videos, music, livestreams, and Shorts via now.gg cloud streaming with automatic CloudMoon fallback if blocked.",
      "tip": "Use Fullscreen for widescreen videos, or try the CloudMoon backup if now.gg hits a queue.",
      "note": "Launches YouTube via now.gg proxy with automatic CloudMoon fallback if blocked.",
      "externalUrl": "/api/proxy?url=https%3A%2F%2Fnow.gg%2Fapps%2Fgoogle-llc%2F1395%2Fyoutube.html",
      "controls": [
        {
          "key": "Click / Tap",
          "action": "Search & Play Videos"
        },
        {
          "key": "Fullscreen",
          "action": "Expand Video Player"
        }
      ],
      "thumbnail": "https://play-lh.googleusercontent.com/QNmuZQc9I6Zbe3mWnSr0hycnENqGFCI5p3yE29Hkxtf22T0IWS6zTrpxULLyyjWpB7ONAXDsDQXnXcVWokl3eg=w240-h480-rw",
      "iframeHtml": "<iframe src=\"./games/youtube.html\" title=\"YouTube\" allow=\"fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/youtube.html",
        "title": "YouTube",
        "allow": "fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad"
      }
    },
    {
      "id": "zombie-road",
      "title": "Zombie Road",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Arcade",
      "featured": false,
      "imageFit": "contain",
      "description": "High-speed road chase shooter where you defend your getaway truck from relentless zombie swarms and armored wasteland vehicles.",
      "tip": "Aim with the mouse and hold Left Click to fire bursts at pursuing zombies and explosive highway barrels.",
      "note": "Initial Unity WebGL download can take a few moments on first boot. Click inside the stage once loaded to capture aiming.",
      "externalUrl": "./games/zombie-road-embed.html",
      "controls": [
        {
          "key": "Mouse Move",
          "action": "Aim weapon"
        },
        {
          "key": "Left Click (Hold)",
          "action": "Fire"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYpguHAj0WgZjZqNFVQdEI468KldQNxLEi-bq7gUNd7zCSq3G0OFTPhIc&s=10",
      "iframeHtml": "<iframe src=\"./games/zombie-road.html\" title=\"Zombie Road\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/zombie-road.html",
        "title": "Zombie Road",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    },
    {
      "id": "zomblox",
      "title": "Zomblox",
      "category": "Action",
      "players": "1 Player",
      "difficulty": "Survival",
      "featured": false,
      "imageFit": "cover",
      "description": "Battle relentless waves of blocky undead across stylized 3D survival arenas. Unlock heavier firepower, kite hordes around cover, and stay alive.",
      "tip": "Click inside the arena to lock mouse look. Move with WASD, sprint with Shift, jump with Space, fire with Left Click, and reload with R.",
      "note": "Downloads segmented Unity WebGL assets directly inside the launcher. Wait a few seconds during initial load.",
      "controls": [
        {
          "key": "W A S D",
          "action": "Move"
        },
        {
          "key": "Mouse / Left Click",
          "action": "Look & Fire"
        },
        {
          "key": "R",
          "action": "Reload"
        },
        {
          "key": "Shift / Space",
          "action": "Sprint & Jump"
        }
      ],
      "thumbnail": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS6Rdzi_BZZtDw1KiZhRD9hD1h3Aa8X8y42m7lZYN9Zy52n0vSaVQEKknZo&s=10",
      "iframeHtml": "<iframe src=\"./games/zomblox.html\" title=\"Zomblox\" allow=\"fullscreen; autoplay; encrypted-media; pointer-lock; gamepad\" loading=\"eager\"></iframe>",
      "iframe": {
        "src": "./games/zomblox.html",
        "title": "Zomblox",
        "allow": "fullscreen; autoplay; encrypted-media; pointer-lock; gamepad"
      }
    }
  ]
};
