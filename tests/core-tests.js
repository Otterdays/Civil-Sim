/**
 * Core Simulation Tests
 * Tests for resources, cities, civilizations, and diplomacy
 */

// ============================================
// UTILITY TESTS
// ============================================
TestRunner.describe('Utils', () => {
    TestRunner.test('randomInt returns value in range', (assert) => {
        for (let i = 0; i < 100; i++) {
            const val = Utils.randomInt(5, 10);
            assert.between(val, 5, 10, 'randomInt');
        }
    });

    TestRunner.test('randomFloat returns value in range', (assert) => {
        for (let i = 0; i < 100; i++) {
            const val = Utils.randomFloat(0.5, 1.5);
            assert.between(val, 0.5, 1.5, 'randomFloat');
        }
    });

    TestRunner.test('clamp constrains values', (assert) => {
        assert.equal(Utils.clamp(5, 0, 10), 5, 'clamp middle');
        assert.equal(Utils.clamp(-5, 0, 10), 0, 'clamp below');
        assert.equal(Utils.clamp(15, 0, 10), 10, 'clamp above');
    });

    TestRunner.test('distance calculates correctly', (assert) => {
        assert.equal(Utils.distance(0, 0, 3, 4), 5, 'distance 3-4-5 triangle');
        assert.equal(Utils.distance(0, 0, 0, 0), 0, 'distance zero');
    });

    TestRunner.test('formatYear handles BC/AD', (assert) => {
        assert.equal(Utils.formatYear(-4000), '4000 BC', 'BC year');
        assert.equal(Utils.formatYear(2000), '2000 AD', 'AD year');
    });

    TestRunner.test('generateId creates unique IDs', (assert) => {
        const ids = new Set();
        for (let i = 0; i < 100; i++) {
            ids.add(Utils.generateId());
        }
        assert.equal(ids.size, 100, 'All IDs unique');
    });
});

// ============================================
// CITY TESTS
// ============================================
TestRunner.describe('City', () => {
    TestRunner.test('city initializes with correct defaults', (assert) => {
        // Create mock civ
        const mockCiv = { id: 'test-civ', name: 'TestCiv' };
        const city = new City(mockCiv, 10, 10, 'TestCity', true);

        assert.equal(city.name, 'TestCity', 'City name');
        assert.equal(city.x, 10, 'City x position');
        assert.equal(city.y, 10, 'City y position');
        assert.true(city.isCapital, 'Is capital');
        assert.equal(city.population, Config.start.startingPop, 'Starting population');
    });

    TestRunner.test('calculateFoodNeeded increases with population', (assert) => {
        const mockCiv = { id: 'test-civ', name: 'TestCiv' };
        const city = new City(mockCiv, 10, 10, 'TestCity', false);

        const food1 = city.calculateFoodNeeded();
        city.population = 10;
        const food10 = city.calculateFoodNeeded();

        assert.greaterThan(food10, food1, 'Food needed increases');
    });

    TestRunner.test('city strength includes capital bonus', (assert) => {
        const mockCiv = { id: 'test-civ', name: 'TestCiv' };
        const capital = new City(mockCiv, 10, 10, 'Capital', true);
        const regular = new City(mockCiv, 20, 20, 'Regular', false);

        capital.population = 5;
        regular.population = 5;

        assert.greaterThan(capital.getStrength(), regular.getStrength(), 'Capital stronger');
    });
});

// ============================================
// CIVILIZATION TESTS
// ============================================
TestRunner.describe('Civilization', () => {
    TestRunner.test('civilization initializes correctly', (assert) => {
        const config = { name: 'TestCiv', color: '#ff0000', icon: '🏛️' };
        const civ = new Civilization('test-id', config);

        assert.equal(civ.name, 'TestCiv', 'Civ name');
        assert.equal(civ.color, '#ff0000', 'Civ color');
        assert.arrayLength(civ.cities, 0, 'No cities initially');
        assert.false(civ.isEliminated, 'Not eliminated');
    });

    TestRunner.test('personality values are in valid range', (assert) => {
        const config = { name: 'TestCiv', color: '#ff0000', icon: '🏛️' };
        const civ = new Civilization('test-id', config);

        assert.between(civ.personality.aggression, 0, 1, 'Aggression range');
        assert.between(civ.personality.expansion, 0, 1, 'Expansion range');
        assert.between(civ.personality.diplomacy, 0, 1, 'Diplomacy range');
        assert.between(civ.personality.science, 0, 1, 'Science range');
    });

    TestRunner.test('modifyRelation clamps to valid range', (assert) => {
        const config = { name: 'TestCiv', color: '#ff0000', icon: '🏛️' };
        const civ = new Civilization('test-id', config);

        civ.modifyRelation('other-civ', 200);
        assert.equal(civ.getRelation('other-civ'), 100, 'Clamped to max');

        civ.modifyRelation('other-civ', -300);
        assert.equal(civ.getRelation('other-civ'), -100, 'Clamped to min');
    });

    TestRunner.test('calculateScienceNeeded scales with era', (assert) => {
        const config = { name: 'TestCiv', color: '#ff0000', icon: '🏛️' };
        const civ = new Civilization('test-id', config);

        const era0 = civ.calculateScienceNeeded();
        civ.currentEra = 1;
        const era1 = civ.calculateScienceNeeded();

        assert.greaterThan(era1, era0, 'Science needed increases with era');
    });
});

// ============================================
// DIPLOMACY TESTS
// ============================================
TestRunner.describe('Diplomacy', () => {
    TestRunner.test('war state is bidirectional', (assert) => {
        const config1 = { name: 'Civ1', color: '#ff0000', icon: '🏛️' };
        const config2 = { name: 'Civ2', color: '#0000ff', icon: '⚱️' };
        const civ1 = new Civilization('civ-1', config1);
        const civ2 = new Civilization('civ-2', config2);

        const mockGame = { logEvent: () => { } };
        civ1.declareWar(civ2, mockGame);

        assert.true(civ1.atWarWith.has('civ-2'), 'Civ1 at war with Civ2');
        assert.true(civ2.atWarWith.has('civ-1'), 'Civ2 at war with Civ1');
    });

    TestRunner.test('peace removes war state', (assert) => {
        const config1 = { name: 'Civ1', color: '#ff0000', icon: '🏛️' };
        const config2 = { name: 'Civ2', color: '#0000ff', icon: '⚱️' };
        const civ1 = new Civilization('civ-1', config1);
        const civ2 = new Civilization('civ-2', config2);

        const mockGame = { logEvent: () => { } };
        civ1.declareWar(civ2, mockGame);
        civ1.makePeace(civ2, mockGame);

        assert.false(civ1.atWarWith.has('civ-2'), 'Civ1 not at war');
        assert.false(civ2.atWarWith.has('civ-1'), 'Civ2 not at war');
    });

    TestRunner.test('war removes alliance', (assert) => {
        const config1 = { name: 'Civ1', color: '#ff0000', icon: '🏛️' };
        const config2 = { name: 'Civ2', color: '#0000ff', icon: '⚱️' };
        const civ1 = new Civilization('civ-1', config1);
        const civ2 = new Civilization('civ-2', config2);

        civ1.alliances.add('civ-2');
        civ2.alliances.add('civ-1');

        const mockGame = { logEvent: () => { } };
        civ1.declareWar(civ2, mockGame);

        assert.false(civ1.alliances.has('civ-2'), 'Alliance removed from Civ1');
        assert.false(civ2.alliances.has('civ-1'), 'Alliance removed from Civ2');
    });
});

// ============================================
// CONFIG TESTS
// ============================================
TestRunner.describe('Config', () => {
    TestRunner.test('terrain yields all have required properties', (assert) => {
        for (const [terrain, yields] of Object.entries(Config.terrainYields)) {
            assert.exists(yields.food, `${terrain} has food`);
            assert.exists(yields.production, `${terrain} has production`);
            assert.exists(yields.gold, `${terrain} has gold`);
        }
    });

    TestRunner.test('eras are ordered chronologically', (assert) => {
        for (let i = 1; i < Config.eras.length; i++) {
            assert.greaterThan(Config.eras[i].year, Config.eras[i - 1].year,
                `Era ${i} after era ${i - 1}`);
        }
    });

    TestRunner.test('all civilizations have required properties', (assert) => {
        for (const civ of Config.civilizations) {
            assert.exists(civ.name, 'Civ has name');
            assert.exists(civ.color, 'Civ has color');
            assert.exists(civ.icon, 'Civ has icon');
        }
    });
});

// ============================================
// TECHNOLOGY TESTS
// ============================================
TestRunner.describe('Technology', () => {
    TestRunner.test('all technologies have required properties', (assert) => {
        for (const [key, tech] of Object.entries(Technologies)) {
            assert.exists(tech.era, `${key} has era`);
            assert.exists(tech.name, `${key} has name`);
            assert.exists(tech.cost, `${key} has cost`);
            assert.greaterThan(tech.cost, 0, `${key} cost positive`);
        }
    });

    TestRunner.test('tech manager tracks research correctly', (assert) => {
        const mockCiv = { currentEra: 0 };
        const techManager = new TechManager(mockCiv);

        assert.equal(techManager.researched.size, 0, 'No techs researched initially');

        const available = techManager.getAvailable();
        assert.greaterThan(available.length, 0, 'Has available techs');
    });
});

console.log('📦 Core tests loaded. Run with: TestRunner.run()');
