/* ==========================================================================
   ZÁLOŽNÍ DATA PRO PŘÍMÉ OTEVŘENÍ BEZ SERVERU (file:///)
   ========================================================================== */

const FALLBACK_FESTIVAL_XML = `<?xml version="1.0" encoding="UTF-8"?>
<festival name="RockStorm" year="2027">
    <metadata>
        <location>Praha, Letiště Letňany</location>
        <startDate>2027-06-12</startDate>
        <endDate>2027-06-14</endDate>
        <currency>CZK</currency>
    </metadata>

    <venues>
        <venue id="v01">
            <name>Thunder Stage</name>
            <type>Hlavní Open-air</type>
            <capacity>25000</capacity>
        </venue>
        <venue id="v02">
            <name>The Hangar</name>
            <type>Krytá hala</type>
            <capacity>8000</capacity>
        </venue>
        <venue id="v03">
            <name>Sonic Shelter</name>
            <type>Alternativní stage</type>
            <capacity>6500</capacity>
        </venue>
        <venue id="v04">
            <name>Rebel Corner</name>
            <type>Malá Stage</type>
            <capacity>4200</capacity>
        </venue>
    </venues>

    <performers>
        <performer id="p01"><name>Iron Echo</name><genre>Heavy Metal</genre><image>src/assets/bands/p01.jpg</image></performer>
        <performer id="p02"><name>Prague Punk Project</name><genre>Punk Rock</genre><image>src/assets/bands/p02.jpg</image></performer>
        <performer id="p03"><name>Vltava Rebels</name><genre>Hard Rock</genre><image>src/assets/bands/p03.jpg</image></performer>
        <performer id="p04"><name>Diesel Heart</name><genre>Rock'n'Roll</genre><image>src/assets/bands/p04.jpg</image></performer>
        <performer id="p05"><name>Rusty Strings</name><genre>Grunge</genre><image>src/assets/bands/p05.jpg</image></performer>
        <performer id="p06"><name>Voltage High</name><genre>Hard Rock</genre><image>src/assets/bands/p06.jpg</image></performer>
        <performer id="p07"><name>Sonic Boom</name><genre>Alternative</genre><image>src/assets/bands/p07.jpg</image></performer>
        <performer id="p08"><name>Midnight Riot</name><genre>Punk</genre><image>src/assets/bands/p08.jpg</image></performer>
        <performer id="p09"><name>Black Leather</name><genre>Metal</genre><image>src/assets/bands/p09.jpg</image></performer>
        <performer id="p10"><name>The Shakers</name><genre>Indie Rock</genre><image>src/assets/bands/p10.jpg</image></performer>
        <performer id="p11"><name>Crimson Fog</name><genre>Psychedelic Rock</genre><image>src/assets/bands/p11.jpg</image></performer>
        <performer id="p12"><name>Steel Viper</name><genre>Heavy Metal</genre><image>src/assets/bands/p12.jpg</image></performer>
        <performer id="p13"><name>Neon Outlaws</name><genre>Synth Rock</genre><image>src/assets/bands/p13.jpg</image></performer>
        <performer id="p14"><name>Gravity Zero</name><genre>Alternative</genre><image>src/assets/bands/p14.jpg</image></performer>
        <performer id="p15"><name>Concrete Jungle</name><genre>Hardcore</genre><image>src/assets/bands/p15.jpg</image></performer>
        <performer id="p16"><name>Electric Serpent</name><genre>Hard Rock</genre><image>src/assets/bands/p16.jpg</image></performer>
        <performer id="p17"><name>Thunder Road</name><genre>Classic Rock</genre><image>src/assets/bands/p17.jpg</image></performer>
        <performer id="p18"><name>Velvet Hammer</name><genre>Indie</genre><image>src/assets/bands/p18.jpg</image></performer>
        <performer id="p19"><name>Rogue Wave</name><genre>Post-Rock</genre><image>src/assets/bands/p19.jpg</image></performer>
        <performer id="p20"><name>Silent Screams</name><genre>Metalcore</genre><image>src/assets/bands/p20.jpg</image></performer>
        <performer id="p21"><name>Broken Gears</name><genre>Industrial</genre><image>src/assets/bands/p21.jpg</image></performer>
        <performer id="p22"><name>Urban Nomad</name><genre>Rock</genre><image>src/assets/bands/p22.jpg</image></performer>
        <performer id="p23"><name>Solar Flare</name><genre>Space Rock</genre><image>src/assets/bands/p23.jpg</image></performer>
        <performer id="p24"><name>Dark Matter</name><genre>Gothic Metal</genre><image>src/assets/bands/p24.jpg</image></performer>
        <performer id="p25"><name>Bitter Sweet</name><genre>Grunge</genre><image>src/assets/bands/p25.jpg</image></performer>
        <performer id="p26"><name>Lost Echoes</name><genre>Alternative</genre><image>src/assets/bands/p26.jpg</image></performer>
        <performer id="p27"><name>Shadow Play</name><genre>Post-Punk</genre><image>src/assets/bands/p27.jpg</image></performer>
        <performer id="p28"><name>Wild Cards</name><genre>Punk Rock</genre><image>src/assets/bands/p28.jpg</image></performer>
        <performer id="p29"><name>Ghost Train</name><genre>Blues Rock</genre><image>src/assets/bands/p29.jpg</image></performer>
        <performer id="p30"><name>Silver Bullet</name><genre>Heavy Metal</genre><image>src/assets/bands/p30.jpg</image></performer>
        <performer id="p31"><name>Dirty Boots</name><genre>Grunge</genre><image>src/assets/bands/p31.jpg</image></performer>
        <performer id="p32"><name>Night Crawlers</name><genre>Hard Rock</genre><image>src/assets/bands/p32.jpg</image></performer>
        <performer id="p33"><name>Fire Starters</name><genre>Punk</genre><image>src/assets/bands/p33.jpg</image></performer>
        <performer id="p34"><name>Cold Fusion</name><genre>Progressive Rock</genre><image>src/assets/bands/p34.jpg</image></performer>
        <performer id="p35"><name>Brave New World</name><genre>Alternative</genre><image>src/assets/bands/p35.jpg</image></performer>
        <performer id="p36"><name>Wicked Game</name><genre>Hard Rock</genre><image>src/assets/bands/p36.jpg</image></performer>
        <performer id="p37"><name>Last Resort</name><genre>Nu-Metal</genre><image>src/assets/bands/p37.jpg</image></performer>
        <performer id="p38"><name>Final Frontier</name><genre>Power Metal</genre><image>src/assets/bands/p38.jpg</image></performer>
        <performer id="p39"><name>Twisted Logic</name><genre>Alternative</genre><image>src/assets/bands/p39.jpg</image></performer>
        <performer id="p40"><name>Rebel Soul</name><genre>Rock'n'Roll</genre><image>src/assets/bands/p40.jpg</image></performer>
        <performer id="p41"><name>Heart of Glass</name><genre>New Wave</genre><image>src/assets/bands/p41.jpg</image></performer>
        <performer id="p42"><name>Iron Shield</name><genre>Metal</genre><image>src/assets/bands/p42.jpg</image></performer>
        <performer id="p43"><name>Desert Rose</name><genre>Stoner Rock</genre><image>src/assets/bands/p43.jpg</image></performer>
        <performer id="p44"><name>Storm Chasers</name><genre>Hard Rock</genre><image>src/assets/bands/p44.jpg</image></performer>
        <performer id="p45"><name>Burning Bridges</name><genre>Punk Rock</genre><image>src/assets/bands/p45.jpg</image></performer>
        <performer id="p46"><name>The Underdogs</name><genre>Alternative</genre><image>src/assets/bands/p46.jpg</image></performer>
        <performer id="p47"><name>The Outcasts</name><genre>Punk</genre><image>src/assets/bands/p47.jpg</image></performer>
        <performer id="p48"><name>Grim Tidings</name><genre>Doom Metal</genre><image>src/assets/bands/p48.jpg</image></performer>
        <performer id="p49"><name>Eternal Echo</name><genre>Atmospheric Rock</genre><image>src/assets/bands/p49.jpg</image></performer>
        <performer id="p50"><name>Static Age</name><genre>Punk Rock</genre><image>src/assets/bands/p50.jpg</image></performer>
        <performer id="p51"><name>Radio Silence</name><genre>Post-Punk</genre><image>src/assets/bands/p51.jpg</image></performer>
        <performer id="p52"><name>Lost Souls</name><genre>Grunge</genre><image>src/assets/bands/p52.jpg</image></performer>
        <performer id="p53"><name>Phoenix Rising</name><genre>Symphonic Metal</genre><image>src/assets/bands/p53.jpg</image></performer>
        <performer id="p54"><name>Ground Zero</name><genre>Thrash Metal</genre><image>src/assets/bands/p54.jpg</image></performer>
        <performer id="p55"><name>Critical Mass</name><genre>Hardcore</genre><image>src/assets/bands/p55.jpg</image></performer>
        <performer id="p56"><name>High Tension</name><genre>Hard Rock</genre><image>src/assets/bands/p56.jpg</image></performer>
        <performer id="p57"><name>Dead Ends</name><genre>Punk</genre><image>src/assets/bands/p57.jpg</image></performer>
        <performer id="p58"><name>Hollow Point</name><genre>Metal</genre><image>src/assets/bands/p58.jpg</image></performer>
        <performer id="p59"><name>The Stormbringers</name><genre>Heavy Metal</genre><image>src/assets/bands/p59.jpg</image></performer>
        <performer id="p60"><name>Grand Finale</name><genre>Epic Rock</genre><image>src/assets/bands/p60.jpg</image></performer>
    </performers>

    <program>
        <!-- FRIDAY (2027-06-12) -->
        <event id="e01" venueRef="v01" performerRef="p45"><date>2027-06-12</date><time>14:00</time><duration>60</duration><title>Burning Bridges Live</title></event>
        <event id="e02" venueRef="v03" performerRef="p12"><date>2027-06-12</date><time>14:00</time><duration>60</duration><title>Steel Viper Venom</title></event>
        <event id="e03" venueRef="v04" performerRef="p28"><date>2027-06-12</date><time>14:30</time><duration>60</duration><title>Wild Cards Gamble</title></event>
        <event id="e04" venueRef="v02" performerRef="p02"><date>2027-06-12</date><time>15:30</time><duration>60</duration><title>Prague Punk Project Underground</title></event>
        <event id="e05" venueRef="v01" performerRef="p56"><date>2027-06-12</date><time>16:00</time><duration>60</duration><title>High Tension Current</title></event>
        <event id="e06" venueRef="v03" performerRef="p33"><date>2027-06-12</date><time>16:15</time><duration>45</duration><title>Fire Starters Spark</title></event>
        <event id="e07" venueRef="v04" performerRef="p09"><date>2027-06-12</date><time>17:30</time><duration>60</duration><title>Black Leather Metal</title></event>
        <event id="e08" venueRef="v02" performerRef="p18"><date>2027-06-12</date><time>17:30</time><duration>60</duration><title>Velvet Hammer Strike</title></event>
        <event id="e09" venueRef="v01" performerRef="p60"><date>2027-06-12</date><time>18:00</time><duration>75</duration><title>Grand Finale: Part One</title></event>
        <event id="e10" venueRef="v03" performerRef="p41"><date>2027-06-12</date><time>18:30</time><duration>60</duration><title>Heart of Glass Shards</title></event>
        <event id="e11" venueRef="v01" performerRef="p22"><date>2027-06-12</date><time>20:00</time><duration>90</duration><title>Urban Nomad Journey</title></event>
        <event id="e12" venueRef="v04" performerRef="p05"><date>2027-06-12</date><time>20:00</time><duration>60</duration><title>Rusty Strings Grunge Night</title></event>
        <event id="e13" venueRef="v02" performerRef="p37"><date>2027-06-12</date><time>20:30</time><duration>60</duration><title>Last Resort Escape</title></event>
        <event id="e14" venueRef="v03" performerRef="p51"><date>2027-06-12</date><time>22:00</time><duration>60</duration><title>Radio Silence Signal</title></event>
        <event id="e15" venueRef="v01" performerRef="p14"><date>2027-06-12</date><time>22:15</time><duration>75</duration><title>Gravity Zero Flight</title></event>
        <event id="e16" venueRef="v04" performerRef="p29"><date>2027-06-12</date><time>22:30</time><duration>60</duration><title>Ghost Train Ride</title></event>
        <event id="e17" venueRef="v03" performerRef="p08"><date>2027-06-12</date><time>00:00</time><duration>60</duration><title>Midnight Riot Chaos</title></event>
        <event id="e18" venueRef="v02" performerRef="p48"><date>2027-06-12</date><time>00:00</time><duration>60</duration><title>Grim Tidings Prophecy</title></event>
        <event id="e19" venueRef="v01" performerRef="p21"><date>2027-06-12</date><time>00:30</time><duration>60</duration><title>Broken Gears Industrial</title></event>
        <event id="e20" venueRef="v04" performerRef="p58"><date>2027-06-12</date><time>01:30</time><duration>60</duration><title>Hollow Point Impact</title></event>

        <!-- SATURDAY (2027-06-13) -->
        <event id="e21" venueRef="v01" performerRef="p03"><date>2027-06-13</date><time>13:00</time><duration>60</duration><title>Vltava Rebels Awakening</title></event>
        <event id="e22" venueRef="v04" performerRef="p54"><date>2027-06-13</date><time>13:00</time><duration>45</duration><title>Ground Zero Impact</title></event>
        <event id="e23" venueRef="v02" performerRef="p17"><date>2027-06-13</date><time>13:30</time><duration>60</duration><title>Thunder Road Classic</title></event>
        <event id="e24" venueRef="v03" performerRef="p39"><date>2027-06-13</date><time>14:30</time><duration>60</duration><title>Twisted Logic Maze</title></event>
        <event id="e25" venueRef="v01" performerRef="p01"><date>2027-06-13</date><time>15:00</time><duration>60</duration><title>Iron Echo Resonance</title></event>
        <event id="e26" venueRef="v04" performerRef="p43"><date>2027-06-13</date><time>15:15</time><duration>60</duration><title>Desert Rose Bloom</title></event>
        <event id="e27" venueRef="v03" performerRef="p11"><date>2027-06-13</date><time>17:00</time><duration>60</duration><title>Crimson Fog Psychedelia</title></event>
        <event id="e28" venueRef="v02" performerRef="p52"><date>2027-06-13</date><time>17:00</time><duration>60</duration><title>Lost Souls Reflection</title></event>
        <event id="e29" venueRef="v01" performerRef="p06"><date>2027-06-13</date><time>17:30</time><duration>75</duration><title>Voltage High Current</title></event>
        <event id="e30" venueRef="v04" performerRef="p35"><date>2027-06-13</date><time>18:00</time><duration>60</duration><title>Brave New World Anthem</title></event>
        <event id="e31" venueRef="v01" performerRef="p59"><date>2027-06-13</date><time>20:00</time><duration>120</duration><title>SATURDAY HEADLINER: The Stormbringers</title></event>
        <event id="e32" venueRef="v03" performerRef="p24"><date>2027-06-13</date><time>20:00</time><duration>60</duration><title>Dark Matter Ritual</title></event>
        <event id="e33" venueRef="v02" performerRef="p47"><date>2027-06-13</date><time>20:45</time><duration>75</duration><title>The Outcasts Rebellion</title></event>
        <event id="e34" venueRef="v04" performerRef="p10"><date>2027-06-13</date><time>21:00</time><duration>60</duration><title>The Shakers Indie Session</title></event>
        <event id="e35" venueRef="v01" performerRef="p55"><date>2027-06-13</date><time>22:30</time><duration>60</duration><title>Critical Mass Core</title></event>
        <event id="e36" venueRef="v03" performerRef="p20"><date>2027-06-13</date><time>22:30</time><duration>60</duration><title>Silent Screams Darkness</title></event>
        <event id="e37" venueRef="v02" performerRef="p31"><date>2027-06-13</date><time>23:00</time><duration>60</duration><title>Dirty Boots Grunge</title></event>
        <event id="e38" venueRef="v04" performerRef="p13"><date>2027-06-13</date><time>00:15</time><duration>60</duration><title>Neon Outlaws Midnight</title></event>
        <event id="e39" venueRef="v01" performerRef="p49"><date>2027-06-13</date><time>00:30</time><duration>60</duration><title>Eternal Echo Sound</title></event>
        <event id="e40" venueRef="v03" performerRef="p07"><date>2027-06-13</date><time>00:30</time><duration>45</duration><title>Sonic Boom Finale</title></event>

        <!-- SUNDAY (2027-06-14) -->
        <event id="e41" venueRef="v01" performerRef="p25"><date>2027-06-14</date><time>13:00</time><duration>60</duration><title>Bitter Sweet Symphony</title></event>
        <event id="e42" venueRef="v04" performerRef="p16"><date>2027-06-14</date><time>13:00</time><duration>45</duration><title>Electric Serpent Coil</title></event>
        <event id="e43" venueRef="v02" performerRef="p38"><date>2027-06-14</date><time>13:30</time><duration>60</duration><title>Final Frontier Space</title></event>
        <event id="e44" venueRef="v03" performerRef="p30"><date>2027-06-14</date><time>14:30</time><duration>60</duration><title>Silver Bullet Barrage</title></event>
        <event id="e45" venueRef="v01" performerRef="p53"><date>2027-06-14</date><time>15:00</time><duration>60</duration><title>Phoenix Rising Flight</title></event>
        <event id="e46" venueRef="v04" performerRef="p04"><date>2027-06-14</date><time>15:30</time><duration>60</duration><title>Diesel Heart Drive</title></event>
        <event id="e47" venueRef="v02" performerRef="p32"><date>2027-06-14</date><time>16:30</time><duration>60</duration><title>Night Crawlers Raid</title></event>
        <event id="e48" venueRef="v03" performerRef="p23"><date>2027-06-14</date><time>17:00</time><duration>60</duration><title>Solar Flare Ignition</title></event>
        <event id="e49" venueRef="v01" performerRef="p42"><date>2027-06-14</date><time>17:30</time><duration>75</duration><title>Iron Shield Defense</title></event>
        <event id="e50" venueRef="v04" performerRef="p19"><date>2027-06-14</date><time>18:00</time><duration>60</duration><title>Rogue Wave Surfing</title></event>
        <event id="e51" venueRef="v02" performerRef="p27"><date>2027-06-14</date><time>19:30</time><duration>60</duration><title>Shadow Play Mystery</title></event>
        <event id="e52" venueRef="v03" performerRef="p34"><date>2027-06-14</date><time>19:30</time><duration>60</duration><title>Cold Fusion Progressive</title></event>
        <event id="e53" venueRef="v01" performerRef="p15"><date>2027-06-14</date><time>20:00</time><duration>90</duration><title>SUNDAY HEADLINER: Concrete Jungle</title></event>
        <event id="e54" venueRef="v04" performerRef="p46"><date>2027-06-14</date><time>21:00</time><duration>60</duration><title>The Underdogs Victory</title></event>
        <event id="e55" venueRef="v02" performerRef="p36"><date>2027-06-14</date><time>22:00</time><duration>60</duration><title>Wicked Game Shadows</title></event>
        <event id="e56" venueRef="v03" performerRef="p50"><date>2027-06-14</date><time>22:00</time><duration>60</duration><title>Static Age Transmission</title></event>
        <event id="e57" venueRef="v01" performerRef="p44"><date>2027-06-14</date><time>22:30</time><duration>60</duration><title>Storm Chasers Pursuit</title></event>
        <event id="e58" venueRef="v04" performerRef="p26"><date>2027-06-14</date><time>23:30</time><duration>60</duration><title>Lost Echoes Found</title></event>
        <event id="e59" venueRef="v02" performerRef="p40"><date>2027-06-14</date><time>00:00</time><duration>60</duration><title>Rebel Soul Awakening</title></event>
        <event id="e60" venueRef="v03" performerRef="p57"><date>2027-06-14</date><time>00:15</time><duration>60</duration><title>Dead Ends Finality</title></event>
    </program>
</festival>
`;

const FALLBACK_USERS_JSON = {
    users: [
        {
            "id": 1,
            "username": "Tomas",
            "email": "tomas@example.com",
            "password": "password123"
        }
    ]
};