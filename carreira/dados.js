// Base de dados do jogo: ligas, clubes reais, seleções, competições e nomes.
// Clube: [nome exibido, força do elenco (40 a 92), título do artigo na Wikipédia em inglês].
// A força é a média aproximada dos titulares, na escala do OVR do jogador.

export const ANO_INICIAL = 2026;

// conf: confederação. vagas: [principal continental, secundária continental]. copa: copa nacional.
export const LIGAS = [
  { id: 'BRA1', nome: 'Brasileirão', pais: 'BRA', div: 1, jogos: 38, vagas: [6, 6], copa: 'Copa do Brasil', clubes: [
    ['Flamengo', 80, 'CR Flamengo'], ['Palmeiras', 80, 'SE Palmeiras'], ['Cruzeiro', 76, 'Cruzeiro Esporte Clube'],
    ['Mirassol', 70, 'Mirassol Futebol Clube'], ['Fluminense', 75, 'Fluminense FC'], ['Botafogo', 76, 'Botafogo de Futebol e Regatas'],
    ['Bahia', 73, 'Esporte Clube Bahia'], ['São Paulo', 74, 'São Paulo FC'], ['Grêmio', 72, 'Grêmio Foot-Ball Porto Alegrense'],
    ['Bragantino', 72, 'Red Bull Bragantino'], ['Atlético-MG', 74, 'Clube Atlético Mineiro'], ['Santos', 71, 'Santos FC'],
    ['Corinthians', 73, 'Sport Club Corinthians Paulista'], ['Vasco', 72, 'CR Vasco da Gama'], ['Vitória', 68, 'Esporte Clube Vitória'],
    ['Internacional', 73, 'Sport Club Internacional'], ['Coritiba', 67, 'Coritiba Foot Ball Club'], ['Athletico-PR', 69, 'Club Athletico Paranaense'],
    ['Chapecoense', 65, 'Associação Chapecoense de Futebol'], ['Remo', 65, 'Clube do Remo'],
  ] },
  { id: 'BRA2', nome: 'Série B', pais: 'BRA', div: 2, jogos: 38, vagas: [0, 0], clubes: [
    ['Sport', 66, 'Sport Club do Recife'], ['Ceará', 67, 'Ceará Sporting Club'], ['Fortaleza', 68, 'Fortaleza Esporte Clube'],
    ['Juventude', 64, 'Esporte Clube Juventude'], ['Goiás', 63, 'Goiás Esporte Clube'], ['Novorizontino', 63, 'Grêmio Novorizontino'],
    ['CRB', 61, 'Clube de Regatas Brasil'], ['Avaí', 61, 'Avaí FC'], ['Criciúma', 62, 'Criciúma Esporte Clube'],
    ['Cuiabá', 62, 'Cuiabá Esporte Clube'], ['Atlético-GO', 62, 'Atlético Clube Goianiense'], ['Operário-PR', 60, 'Operário Ferroviário Esporte Clube'],
    ['Vila Nova', 60, 'Vila Nova Futebol Clube'], ['América-MG', 63, 'América Futebol Clube (MG)'], ['Botafogo-SP', 59, 'Botafogo Futebol Clube (SP)'],
    ['Ponte Preta', 59, 'Associação Atlética Ponte Preta'], ['Londrina', 58, 'Londrina Esporte Clube'], ['Náutico', 58, 'Clube Náutico Capibaribe'],
    ['Athletic-MG', 57, 'Athletic Club (Minas Gerais)'], ['São Bernardo', 57, 'São Bernardo Futebol Clube'],
  ] },
  { id: 'ARG1', nome: 'Liga Profesional', pais: 'ARG', div: 1, jogos: 32, vagas: [5, 6], copa: 'Copa Argentina', clubes: [
    ['River Plate', 78, 'Club Atlético River Plate'], ['Boca Juniors', 77, 'Boca Juniors'], ['Racing', 74, 'Racing Club de Avellaneda'],
    ['Independiente', 70, 'Club Atlético Independiente'], ['San Lorenzo', 68, 'San Lorenzo de Almagro'], ['Estudiantes', 72, 'Estudiantes de La Plata'],
    ['Vélez Sarsfield', 71, 'Club Atlético Vélez Sarsfield'], ['Talleres', 70, 'Talleres de Córdoba'], ['Rosario Central', 70, 'Rosario Central'],
    ["Newell's Old Boys", 66, "Newell's Old Boys"], ['Lanús', 69, 'Club Atlético Lanús'], ['Argentinos Juniors', 68, 'Argentinos Juniors'],
    ['Huracán', 67, 'Club Atlético Huracán'], ['Defensa y Justicia', 66, 'Defensa y Justicia'], ['Belgrano', 66, 'Club Atlético Belgrano'],
    ['Tigre', 65, 'Club Atlético Tigre'], ['Banfield', 64, 'Club Atlético Banfield'], ['Platense', 65, 'Club Atlético Platense'],
    ['Gimnasia LP', 64, 'Club de Gimnasia y Esgrima La Plata'], ['Unión', 64, 'Unión de Santa Fe'], ['Instituto', 63, 'Instituto Atlético Central Córdoba'],
    ['Independiente Rivadavia', 63, 'Club Sportivo Independiente Rivadavia'], ['Atlético Tucumán', 63, 'Club Atlético Tucumán'],
    ['Central Córdoba', 62, 'Club Atlético Central Córdoba (Santiago del Estero)'], ['Barracas Central', 62, 'Club Atlético Barracas Central'],
    ['Sarmiento', 61, 'Club Atlético Sarmiento (Junín)'], ['Aldosivi', 61, 'Club Atlético Aldosivi'], ['Deportivo Riestra', 61, 'Club Deportivo Riestra'],
    ['Gimnasia Mendoza', 60, 'Gimnasia y Esgrima de Mendoza'], ['Estudiantes RC', 60, 'Asociación Atlética Estudiantes (Río Cuarto)'],
  ] },
  { id: 'URU1', nome: 'Liga AUF', pais: 'URU', div: 1, jogos: 30, vagas: [3, 4], clubes: [
    ['Peñarol', 69, 'Peñarol'], ['Nacional', 69, 'Club Nacional de Football'], ['Defensor Sporting', 64, 'Defensor Sporting'],
    ['Liverpool', 63, 'Liverpool F.C. (Montevideo)'], ['Danubio', 61, 'Danubio F.C.'], ['Montevideo Wanderers', 60, 'Montevideo Wanderers F.C.'],
    ['Boston River', 60, 'C.A. Boston River'], ['Racing Montevideo', 59, 'Racing Club de Montevideo'], ['Cerro Largo', 58, 'Cerro Largo F.C.'],
    ['Plaza Colonia', 57, 'Club Plaza Colonia de Deportes'],
  ] },
  { id: 'COL1', nome: 'Liga BetPlay', pais: 'COL', div: 1, jogos: 34, vagas: [3, 4], clubes: [
    ['Atlético Nacional', 68, 'Atlético Nacional'], ['Millonarios', 66, 'Millonarios F.C.'], ['América de Cali', 65, 'América de Cali'],
    ['Deportivo Cali', 62, 'Deportivo Cali'], ['Junior', 66, 'Atlético Junior'], ['Independiente Medellín', 64, 'Deportivo Independiente Medellín'],
    ['Santa Fe', 64, 'Independiente Santa Fe'], ['Once Caldas', 62, 'Once Caldas'], ['Deportes Tolima', 63, 'Deportes Tolima'],
    ['Bucaramanga', 62, 'Atlético Bucaramanga'],
  ] },
  { id: 'CHI1', nome: 'Primera División', pais: 'CHI', div: 1, jogos: 30, vagas: [3, 4], clubes: [
    ['Colo-Colo', 66, 'Colo-Colo'], ['Universidad de Chile', 65, 'Club Universidad de Chile'], ['Universidad Católica', 64, 'Club Deportivo Universidad Católica'],
    ['Palestino', 60, 'Club Deportivo Palestino'], ['Huachipato', 60, 'C.D. Huachipato'], ['Audax Italiano', 59, 'Audax Italiano'],
    ['Everton', 58, 'Everton de Viña del Mar'], ['Coquimbo Unido', 60, 'Coquimbo Unido'],
  ] },
  { id: 'PAR1', nome: 'Primera División', pais: 'PAR', div: 1, jogos: 22, vagas: [3, 3], clubes: [
    ['Olimpia', 65, 'Club Olimpia'], ['Cerro Porteño', 65, 'Club Cerro Porteño'], ['Libertad', 64, 'Club Libertad'], ['Guaraní', 60, 'Club Guaraní'],
  ] },
  { id: 'ECU1', nome: 'LigaPro', pais: 'ECU', div: 1, jogos: 30, vagas: [3, 3], clubes: [
    ['LDU Quito', 68, 'L.D.U. Quito'], ['Barcelona SC', 65, 'Barcelona S.C.'], ['Independiente del Valle', 68, 'Independiente del Valle'], ['Emelec', 61, 'C.S. Emelec'],
  ] },
  { id: 'PER1', nome: 'Liga 1', pais: 'PER', div: 1, jogos: 34, vagas: [2, 2], clubes: [
    ['Universitario', 63, 'Club Universitario de Deportes'], ['Alianza Lima', 63, 'Club Alianza Lima'], ['Sporting Cristal', 62, 'Sporting Cristal'],
  ] },
  { id: 'BOL1', nome: 'División Profesional', pais: 'BOL', div: 1, jogos: 30, vagas: [2, 2], clubes: [
    ['Bolívar', 60, 'Club Bolívar'], ['The Strongest', 59, 'Club The Strongest'], ['Always Ready', 57, 'Club Always Ready'], ['Wilstermann', 55, 'Club Jorge Wilstermann'],
  ] },
  { id: 'VEN1', nome: 'Liga FUTVE', pais: 'VEN', div: 1, jogos: 30, vagas: [2, 2], clubes: [
    ['Caracas FC', 58, 'Caracas FC'], ['Deportivo Táchira', 58, 'Deportivo Táchira F.C.'], ['Carabobo', 56, 'Carabobo F.C.'], ['Academia Puerto Cabello', 55, 'Academia Puerto Cabello'],
  ] },
  { id: 'MEX1', nome: 'Liga MX', pais: 'MEX', div: 1, jogos: 34, vagas: [4, 0], copa: null, clubes: [
    ['América', 73, 'Club América'], ['Chivas', 70, 'C.D. Guadalajara'], ['Cruz Azul', 72, 'Cruz Azul'], ['Pumas', 68, 'Club Universidad Nacional'],
    ['Monterrey', 73, 'C.F. Monterrey'], ['Tigres', 73, 'Tigres UANL'], ['Toluca', 71, 'Deportivo Toluca F.C.'], ['Santos Laguna', 65, 'Santos Laguna'],
    ['Pachuca', 68, 'C.F. Pachuca'], ['León', 67, 'Club León'], ['Atlas', 65, 'Atlas F.C.'], ['Necaxa', 64, 'Club Necaxa'],
    ['Puebla', 62, 'Club Puebla'], ['Querétaro', 62, 'Querétaro F.C.'], ['Mazatlán', 61, 'Mazatlán F.C.'], ['Tijuana', 64, 'Club Tijuana'],
    ['Juárez', 63, 'FC Juárez'], ['Atlético San Luis', 63, 'Atlético San Luis'],
  ] },
  { id: 'MLS', nome: 'MLS', pais: 'USA', div: 1, jogos: 34, vagas: [4, 0], copa: 'US Open Cup', clubes: [
    ['Inter Miami', 74, 'Inter Miami CF'], ['LA Galaxy', 68, 'LA Galaxy'], ['LAFC', 71, 'Los Angeles FC'], ['Seattle Sounders', 68, 'Seattle Sounders FC'],
    ['Columbus Crew', 68, 'Columbus Crew'], ['Atlanta United', 66, 'Atlanta United FC'], ['New York City FC', 67, 'New York City FC'],
    ['New York Red Bulls', 65, 'New York Red Bulls'], ['Philadelphia Union', 68, 'Philadelphia Union'], ['FC Cincinnati', 68, 'FC Cincinnati'],
    ['Orlando City', 67, 'Orlando City SC'], ['Nashville SC', 66, 'Nashville SC'], ['Austin FC', 64, 'Austin FC'], ['Portland Timbers', 65, 'Portland Timbers'],
    ['Real Salt Lake', 64, 'Real Salt Lake'], ['Sporting Kansas City', 63, 'Sporting Kansas City'], ['Toronto FC', 63, 'Toronto FC'],
    ['CF Montréal', 62, 'CF Montréal'], ['Vancouver Whitecaps', 67, 'Vancouver Whitecaps FC'], ['Charlotte FC', 65, 'Charlotte FC'],
    ['San Diego FC', 67, 'San Diego FC'], ['Minnesota United', 65, 'Minnesota United FC'], ['Houston Dynamo', 63, 'Houston Dynamo FC'],
    ['FC Dallas', 63, 'FC Dallas'], ['Colorado Rapids', 63, 'Colorado Rapids'], ['Chicago Fire', 64, 'Chicago Fire FC'],
    ['New England Revolution', 62, 'New England Revolution'], ['D.C. United', 61, 'D.C. United'], ['St. Louis City', 62, 'St. Louis City SC'],
    ['San Jose Earthquakes', 63, 'San Jose Earthquakes'],
  ] },
  { id: 'ENG1', nome: 'Premier League', pais: 'ENG', div: 1, jogos: 38, vagas: [5, 2], copa: 'FA Cup', clubes: [
    ['Arsenal', 89, 'Arsenal F.C.'], ['Aston Villa', 82, 'Aston Villa F.C.'], ['Bournemouth', 78, 'AFC Bournemouth'], ['Brentford', 78, 'Brentford F.C.'],
    ['Brighton', 79, 'Brighton & Hove Albion F.C.'], ['Burnley', 74, 'Burnley F.C.'], ['Chelsea', 86, 'Chelsea F.C.'], ['Crystal Palace', 79, 'Crystal Palace F.C.'],
    ['Everton', 77, 'Everton F.C.'], ['Fulham', 77, 'Fulham F.C.'], ['Leeds United', 75, 'Leeds United F.C.'], ['Liverpool', 88, 'Liverpool F.C.'],
    ['Manchester City', 89, 'Manchester City F.C.'], ['Manchester United', 83, 'Manchester United F.C.'], ['Newcastle', 83, 'Newcastle United F.C.'],
    ['Nottingham Forest', 79, 'Nottingham Forest F.C.'], ['Sunderland', 75, 'Sunderland A.F.C.'], ['Tottenham', 82, 'Tottenham Hotspur F.C.'],
    ['West Ham', 77, 'West Ham United F.C.'], ['Wolverhampton', 76, 'Wolverhampton Wanderers F.C.'],
  ] },
  { id: 'ENG2', nome: 'Championship', pais: 'ENG', div: 2, jogos: 46, vagas: [0, 0], clubes: [
    ['Leicester City', 73, 'Leicester City F.C.'], ['Southampton', 73, 'Southampton F.C.'], ['Ipswich Town', 72, 'Ipswich Town F.C.'],
    ['Sheffield United', 71, 'Sheffield United F.C.'], ['Middlesbrough', 70, 'Middlesbrough F.C.'], ['Coventry City', 70, 'Coventry City F.C.'],
    ['Norwich City', 69, 'Norwich City F.C.'], ['West Bromwich', 69, 'West Bromwich Albion F.C.'], ['Watford', 68, 'Watford F.C.'],
    ['Hull City', 67, 'Hull City A.F.C.'], ['Stoke City', 67, 'Stoke City F.C.'], ['Swansea City', 67, 'Swansea City A.F.C.'],
    ['Millwall', 67, 'Millwall F.C.'], ['Bristol City', 68, 'Bristol City F.C.'], ['Blackburn Rovers', 67, 'Blackburn Rovers F.C.'],
    ['Preston North End', 66, 'Preston North End F.C.'], ['QPR', 66, 'Queens Park Rangers F.C.'], ['Derby County', 66, 'Derby County F.C.'],
    ['Portsmouth', 65, 'Portsmouth F.C.'], ['Oxford United', 64, 'Oxford United F.C.'], ['Sheffield Wednesday', 63, 'Sheffield Wednesday F.C.'],
    ['Wrexham', 67, 'Wrexham A.F.C.'], ['Birmingham City', 68, 'Birmingham City F.C.'], ['Charlton Athletic', 64, 'Charlton Athletic F.C.'],
  ] },
  { id: 'ESP1', nome: 'LaLiga', pais: 'ESP', div: 1, jogos: 38, vagas: [4, 2], copa: 'Copa do Rei', clubes: [
    ['Real Madrid', 90, 'Real Madrid CF'], ['Barcelona', 89, 'FC Barcelona'], ['Atlético de Madrid', 85, 'Atlético Madrid'], ['Athletic Bilbao', 80, 'Athletic Bilbao'],
    ['Villarreal', 80, 'Villarreal CF'], ['Real Betis', 79, 'Real Betis'], ['Real Sociedad', 78, 'Real Sociedad'], ['Sevilla', 76, 'Sevilla FC'],
    ['Valencia', 75, 'Valencia CF'], ['Celta de Vigo', 76, 'RC Celta de Vigo'], ['Osasuna', 75, 'CA Osasuna'], ['Girona', 75, 'Girona FC'],
    ['Rayo Vallecano', 75, 'Rayo Vallecano'], ['Mallorca', 74, 'RCD Mallorca'], ['Getafe', 74, 'Getafe CF'], ['Espanyol', 74, 'RCD Espanyol'],
    ['Alavés', 73, 'Deportivo Alavés'], ['Elche', 72, 'Elche CF'], ['Levante', 71, 'Levante UD'], ['Real Oviedo', 71, 'Real Oviedo'],
  ] },
  { id: 'ESP2', nome: 'LaLiga Hypermotion', pais: 'ESP', div: 2, jogos: 42, vagas: [0, 0], clubes: [
    ['Las Palmas', 69, 'UD Las Palmas'], ['Real Valladolid', 68, 'Real Valladolid'], ['Leganés', 68, 'CD Leganés'], ['Racing Santander', 67, 'Racing de Santander'],
    ['Deportivo La Coruña', 67, 'Deportivo de La Coruña'], ['Sporting Gijón', 66, 'Sporting de Gijón'], ['Real Zaragoza', 65, 'Real Zaragoza'],
    ['Almería', 68, 'UD Almería'], ['Granada', 67, 'Granada CF'], ['Cádiz', 66, 'Cádiz CF'], ['Málaga', 66, 'Málaga CF'], ['Eibar', 65, 'SD Eibar'],
  ] },
  { id: 'ITA1', nome: 'Serie A', pais: 'ITA', div: 1, jogos: 38, vagas: [4, 2], copa: 'Coppa Italia', clubes: [
    ['Inter de Milão', 86, 'Inter Milan'], ['Milan', 83, 'AC Milan'], ['Juventus', 83, 'Juventus FC'], ['Napoli', 85, 'SSC Napoli'],
    ['Atalanta', 82, 'Atalanta BC'], ['Roma', 81, 'AS Roma'], ['Lazio', 79, 'SS Lazio'], ['Fiorentina', 78, 'ACF Fiorentina'],
    ['Bologna', 79, 'Bologna FC 1909'], ['Como', 79, 'Como 1907'], ['Torino', 76, 'Torino FC'], ['Udinese', 75, 'Udinese Calcio'],
    ['Genoa', 74, 'Genoa CFC'], ['Cagliari', 73, 'Cagliari Calcio'], ['Lecce', 72, 'US Lecce'], ['Parma', 73, 'Parma Calcio 1913'],
    ['Hellas Verona', 72, 'Hellas Verona FC'], ['Sassuolo', 74, 'US Sassuolo Calcio'], ['Cremonese', 71, 'US Cremonese'], ['Pisa', 71, 'Pisa SC'],
  ] },
  { id: 'GER1', nome: 'Bundesliga', pais: 'GER', div: 1, jogos: 34, vagas: [4, 2], copa: 'Copa da Alemanha', clubes: [
    ['Bayern de Munique', 89, 'FC Bayern Munich'], ['Borussia Dortmund', 83, 'Borussia Dortmund'], ['Bayer Leverkusen', 82, 'Bayer 04 Leverkusen'],
    ['RB Leipzig', 81, 'RB Leipzig'], ['Eintracht Frankfurt', 79, 'Eintracht Frankfurt'], ['Stuttgart', 79, 'VfB Stuttgart'], ['Freiburg', 77, 'SC Freiburg'],
    ['Wolfsburg', 76, 'VfL Wolfsburg'], ["Borussia M'gladbach", 76, 'Borussia Mönchengladbach'], ['Hoffenheim', 77, 'TSG 1899 Hoffenheim'],
    ['Mainz', 75, '1. FSV Mainz 05'], ['Union Berlin', 74, '1. FC Union Berlin'], ['Werder Bremen', 75, 'SV Werder Bremen'], ['Augsburg', 74, 'FC Augsburg'],
    ['Heidenheim', 71, '1. FC Heidenheim'], ['Colônia', 73, '1. FC Köln'], ['Hamburgo', 73, 'Hamburger SV'], ['St. Pauli', 72, 'FC St. Pauli'],
  ] },
  { id: 'FRA1', nome: 'Ligue 1', pais: 'FRA', div: 1, jogos: 34, vagas: [3, 2], copa: 'Copa da França', clubes: [
    ['Paris Saint-Germain', 89, 'Paris Saint-Germain FC'], ['Olympique de Marseille', 80, 'Olympique de Marseille'], ['Monaco', 80, 'AS Monaco FC'],
    ['Lyon', 78, 'Olympique Lyonnais'], ['Lille', 79, 'Lille OSC'], ['Nice', 76, 'OGC Nice'], ['Lens', 77, 'RC Lens'], ['Rennes', 76, 'Stade Rennais FC'],
    ['Strasbourg', 76, 'RC Strasbourg Alsace'], ['Nantes', 72, 'FC Nantes'], ['Toulouse', 73, 'Toulouse FC'], ['Brest', 72, 'Stade Brestois 29'],
    ['Auxerre', 71, 'AJ Auxerre'], ['Angers', 70, 'Angers SCO'], ['Le Havre', 70, 'Le Havre AC'], ['Lorient', 70, 'FC Lorient'],
    ['Metz', 69, 'FC Metz'], ['Paris FC', 72, 'Paris FC'],
  ] },
  { id: 'POR1', nome: 'Liga Portugal', pais: 'POR', div: 1, jogos: 34, vagas: [2, 2], copa: 'Taça de Portugal', clubes: [
    ['Benfica', 81, 'S.L. Benfica'], ['Porto', 81, 'FC Porto'], ['Sporting', 81, 'Sporting CP'], ['Braga', 76, 'S.C. Braga'],
    ['Vitória de Guimarães', 72, 'Vitória S.C.'], ['Famalicão', 70, 'F.C. Famalicão'], ['Gil Vicente', 69, 'Gil Vicente F.C.'], ['Rio Ave', 68, 'Rio Ave F.C.'],
    ['Estoril', 69, 'G.D. Estoril Praia'], ['Casa Pia', 67, 'Casa Pia A.C.'], ['Moreirense', 68, 'Moreirense F.C.'], ['Arouca', 67, 'F.C. Arouca'],
    ['Santa Clara', 68, 'C.D. Santa Clara'], ['Nacional', 66, 'C.D. Nacional'], ['Estrela da Amadora', 66, 'C.F. Estrela da Amadora'],
    ['AVS', 64, 'AVS Futebol SAD'], ['Tondela', 64, 'C.D. Tondela'], ['Alverca', 64, 'F.C. Alverca'],
  ] },
  { id: 'NED1', nome: 'Eredivisie', pais: 'NED', div: 1, jogos: 34, vagas: [2, 2], copa: 'Copa da Holanda', clubes: [
    ['Ajax', 77, 'AFC Ajax'], ['PSV', 79, 'PSV Eindhoven'], ['Feyenoord', 78, 'Feyenoord'], ['AZ Alkmaar', 75, 'AZ Alkmaar'],
    ['Twente', 73, 'FC Twente'], ['Utrecht', 72, 'FC Utrecht'], ['Go Ahead Eagles', 69, 'Go Ahead Eagles'], ['NEC Nijmegen', 70, 'NEC Nijmegen'],
    ['Heerenveen', 68, 'SC Heerenveen'], ['Sparta Rotterdam', 67, 'Sparta Rotterdam'], ['Groningen', 68, 'FC Groningen'], ['Fortuna Sittard', 66, 'Fortuna Sittard'],
    ['PEC Zwolle', 66, 'PEC Zwolle'], ['Heracles', 65, 'Heracles Almelo'], ['Excelsior', 64, 'Excelsior Rotterdam'], ['Telstar', 63, 'SC Telstar'],
    ['NAC Breda', 65, 'NAC Breda'], ['Volendam', 63, 'FC Volendam'],
  ] },
  { id: 'BEL1', nome: 'Pro League', pais: 'BEL', div: 1, jogos: 30, vagas: [1, 2], copa: 'Copa da Bélgica', clubes: [
    ['Club Brugge', 77, 'Club Brugge KV'], ['Anderlecht', 73, 'R.S.C. Anderlecht'], ['Union Saint-Gilloise', 75, 'Royale Union Saint-Gilloise'],
    ['Genk', 73, 'K.R.C. Genk'], ['Gent', 71, 'K.A.A. Gent'], ['Standard Liège', 69, 'Standard Liège'], ['Antwerp', 70, 'Royal Antwerp F.C.'],
    ['Cercle Brugge', 67, 'Cercle Brugge K.S.V.'], ['Mechelen', 68, 'K.V. Mechelen'], ['Charleroi', 67, 'R. Charleroi S.C.'], ['Westerlo', 66, 'K.V.C. Westerlo'],
    ['OH Leuven', 66, 'Oud-Heverlee Leuven'], ['Sint-Truiden', 65, 'Sint-Truidense V.V.'], ['Dender', 63, 'F.C.V. Dender E.H.'],
    ['Zulte Waregem', 64, 'S.V. Zulte Waregem'], ['La Louvière', 62, 'RAAL La Louvière'],
  ] },
  { id: 'TUR1', nome: 'Süper Lig', pais: 'TUR', div: 1, jogos: 34, vagas: [2, 2], copa: 'Copa da Turquia', clubes: [
    ['Galatasaray', 80, 'Galatasaray S.K. (football)'], ['Fenerbahçe', 80, 'Fenerbahçe S.K. (football)'], ['Beşiktaş', 77, 'Beşiktaş J.K.'],
    ['Trabzonspor', 73, 'Trabzonspor'], ['Başakşehir', 71, 'İstanbul Başakşehir F.K.'], ['Samsunspor', 70, 'Samsunspor'], ['Göztepe', 69, 'Göztepe S.K.'],
    ['Kasımpaşa', 67, 'Kasımpaşa S.K.'], ['Antalyaspor', 66, 'Antalyaspor'], ['Konyaspor', 67, 'Konyaspor'], ['Alanyaspor', 67, 'Alanyaspor'],
    ['Rizespor', 66, 'Çaykur Rizespor'],
  ] },
  { id: 'SCO1', nome: 'Premiership', pais: 'SCO', div: 1, jogos: 38, vagas: [1, 1], copa: 'Copa da Escócia', clubes: [
    ['Celtic', 75, 'Celtic F.C.'], ['Rangers', 73, 'Rangers F.C.'], ['Aberdeen', 66, 'Aberdeen F.C.'], ['Hearts', 66, 'Heart of Midlothian F.C.'],
    ['Hibernian', 65, 'Hibernian F.C.'], ['Motherwell', 62, 'Motherwell F.C.'], ['Dundee United', 62, 'Dundee United F.C.'], ['Kilmarnock', 61, 'Kilmarnock F.C.'],
  ] },
  { id: 'AUT1', nome: 'Bundesliga Austríaca', pais: 'AUT', div: 1, jogos: 32, vagas: [1, 1], copa: 'Copa da Áustria', clubes: [
    ['RB Salzburg', 74, 'FC Red Bull Salzburg'], ['Sturm Graz', 71, 'SK Sturm Graz'], ['Rapid Viena', 68, 'SK Rapid Wien'], ['Austria Viena', 67, 'FK Austria Wien'],
    ['LASK', 67, 'LASK'], ['Wolfsberger', 64, 'Wolfsberger AC'], ['Hartberg', 62, 'TSV Hartberg'], ['Blau-Weiß Linz', 61, 'FC Blau-Weiß Linz'],
  ] },
  { id: 'SUI1', nome: 'Super League', pais: 'SUI', div: 1, jogos: 36, vagas: [1, 1], copa: 'Copa da Suíça', clubes: [
    ['Young Boys', 70, 'BSC Young Boys'], ['Basel', 70, 'FC Basel'], ['Servette', 67, 'Servette FC'], ['Lugano', 67, 'FC Lugano'],
    ['Zürich', 65, 'FC Zürich'], ['St. Gallen', 64, 'FC St. Gallen'], ['Luzern', 64, 'FC Luzern'], ['Sion', 63, 'FC Sion'],
  ] },
  { id: 'GRE1', nome: 'Super League Grega', pais: 'GRE', div: 1, jogos: 26, vagas: [1, 1], copa: 'Copa da Grécia', clubes: [
    ['Olympiacos', 74, 'Olympiacos F.C.'], ['Panathinaikos', 71, 'Panathinaikos F.C.'], ['PAOK', 72, 'PAOK FC'], ['AEK Atenas', 72, 'AEK Athens F.C.'],
    ['Aris', 66, 'Aris Thessaloniki F.C.'], ['OFI Creta', 63, 'OFI Crete F.C.'],
  ] },
  { id: 'CRO1', nome: 'HNL', pais: 'CRO', div: 1, jogos: 36, vagas: [1, 1], copa: 'Copa da Croácia', clubes: [
    ['Dinamo Zagreb', 71, 'GNK Dinamo Zagreb'], ['Hajduk Split', 67, 'HNK Hajduk Split'], ['Rijeka', 66, 'HNK Rijeka'], ['Osijek', 63, 'NK Osijek'],
  ] },
  { id: 'KSA1', nome: 'Saudi Pro League', pais: 'KSA', div: 1, jogos: 34, vagas: [3, 0], copa: 'Copa do Rei Saudita', clubes: [
    ['Al-Hilal', 80, 'Al Hilal SFC'], ['Al-Nassr', 79, 'Al Nassr FC'], ['Al-Ittihad', 78, 'Al-Ittihad Club (Jeddah)'], ['Al-Ahli', 78, 'Al-Ahli Saudi FC'],
    ['Al-Qadsiah', 74, 'Al-Qadsiah FC'], ['Al-Shabab', 70, 'Al-Shabab FC (Riyadh)'], ['Al-Ettifaq', 70, 'Al-Ettifaq FC'], ['Al-Taawoun', 68, 'Al-Taawoun FC'],
    ['Al-Fateh', 66, 'Al-Fateh SC'], ['Neom', 70, 'Neom SC'],
  ] },
  { id: 'JPN1', nome: 'J1 League', pais: 'JPN', div: 1, jogos: 38, vagas: [2, 0], copa: 'Copa do Imperador', clubes: [
    ['Vissel Kobe', 68, 'Vissel Kobe'], ['Kawasaki Frontale', 67, 'Kawasaki Frontale'], ['Yokohama F. Marinos', 66, 'Yokohama F. Marinos'],
    ['Urawa Reds', 66, 'Urawa Red Diamonds'], ['Kashima Antlers', 67, 'Kashima Antlers'], ['Sanfrecce Hiroshima', 67, 'Sanfrecce Hiroshima'],
    ['Gamba Osaka', 65, 'Gamba Osaka'], ['FC Tokyo', 64, 'FC Tokyo'],
  ] },
];

// País: nome, código da bandeira (flagcdn), confederação, força da seleção (40 a 95), conjunto de nomes, liga onde os clubes do país jogam.
export const PAISES = {
  BRA: ['Brasil', 'br', 'CONMEBOL', 88, 'br'], ARG: ['Argentina', 'ar', 'CONMEBOL', 90, 'es'], URU: ['Uruguai', 'uy', 'CONMEBOL', 82, 'es'],
  COL: ['Colômbia', 'co', 'CONMEBOL', 82, 'es'], CHI: ['Chile', 'cl', 'CONMEBOL', 70, 'es'], PAR: ['Paraguai', 'py', 'CONMEBOL', 75, 'es'],
  ECU: ['Equador', 'ec', 'CONMEBOL', 78, 'es'], PER: ['Peru', 'pe', 'CONMEBOL', 66, 'es'], BOL: ['Bolívia', 'bo', 'CONMEBOL', 55, 'es'],
  VEN: ['Venezuela', 've', 'CONMEBOL', 64, 'es'],
  MEX: ['México', 'mx', 'CONCACAF', 76, 'es'], USA: ['Estados Unidos', 'us', 'CONCACAF', 75, 'en'], CAN: ['Canadá', 'ca', 'CONCACAF', 72, 'en'],
  ENG: ['Inglaterra', 'gb-eng', 'UEFA', 90, 'en'], ESP: ['Espanha', 'es', 'UEFA', 91, 'es'], FRA: ['França', 'fr', 'UEFA', 91, 'fr'],
  GER: ['Alemanha', 'de', 'UEFA', 87, 'de'], ITA: ['Itália', 'it', 'UEFA', 84, 'it'], POR: ['Portugal', 'pt', 'UEFA', 88, 'pt'],
  NED: ['Países Baixos', 'nl', 'UEFA', 86, 'nl'], BEL: ['Bélgica', 'be', 'UEFA', 82, 'nl'], CRO: ['Croácia', 'hr', 'UEFA', 82, 'hr'],
  TUR: ['Turquia', 'tr', 'UEFA', 77, 'tr'], SUI: ['Suíça', 'ch', 'UEFA', 79, 'de'], AUT: ['Áustria', 'at', 'UEFA', 77, 'de'],
  SCO: ['Escócia', 'gb-sct', 'UEFA', 70, 'en'], GRE: ['Grécia', 'gr', 'UEFA', 68, 'gr'], DEN: ['Dinamarca', 'dk', 'UEFA', 80, 'nordic'],
  NOR: ['Noruega', 'no', 'UEFA', 80, 'nordic'], SWE: ['Suécia', 'se', 'UEFA', 74, 'nordic'], POL: ['Polônia', 'pl', 'UEFA', 74, 'pl'],
  SRB: ['Sérvia', 'rs', 'UEFA', 74, 'hr'], UKR: ['Ucrânia', 'ua', 'UEFA', 74, 'ru'], RUS: ['Rússia', 'ru', 'UEFA', 70, 'ru'],
  JPN: ['Japão', 'jp', 'AFC', 78, 'jp'], KOR: ['Coreia do Sul', 'kr', 'AFC', 76, 'kr'], KSA: ['Arábia Saudita', 'sa', 'AFC', 65, 'ar'],
  AUS: ['Austrália', 'au', 'AFC', 70, 'en'], IRN: ['Irã', 'ir', 'AFC', 72, 'ar'],
  MAR: ['Marrocos', 'ma', 'CAF', 82, 'ar'], SEN: ['Senegal', 'sn', 'CAF', 79, 'fr'], NGA: ['Nigéria', 'ng', 'CAF', 76, 'af'],
  EGY: ['Egito', 'eg', 'CAF', 72, 'ar'], CMR: ['Camarões', 'cm', 'CAF', 72, 'fr'], CIV: ['Costa do Marfim', 'ci', 'CAF', 76, 'fr'],
  GHA: ['Gana', 'gh', 'CAF', 70, 'af'], ALG: ['Argélia', 'dz', 'CAF', 73, 'ar'],
};

// Ordem em que as nacionalidades aparecem na escolha (as mais procuradas primeiro).
export const PAISES_DESTAQUE = ['BRA', 'ARG', 'POR', 'ESP', 'ENG', 'FRA', 'ITA', 'GER', 'URU', 'COL', 'MEX', 'USA', 'NED', 'BEL'];

// Competições. Nomes reais; os troféus são desenhados pelo próprio jogo.
export const CONTINENTAIS = {
  UEFA: ['Champions League', 'Europa League'],
  CONMEBOL: ['Libertadores', 'Sul-Americana'],
  CONCACAF: ['Copa dos Campeões da CONCACAF', null],
  AFC: ['Champions League da Ásia', null],
  CAF: ['Champions League da África', null],
};

export const TORNEIO_SELECOES = {
  UEFA: 'Eurocopa', CONMEBOL: 'Copa América', CONCACAF: 'Copa Ouro', AFC: 'Copa da Ásia', CAF: 'Copa Africana de Nações',
};

// Copa do Mundo de 48 seleções a cada 4 anos; torneio continental dois anos depois de cada Copa.
export const ANOS_COPA = (ano) => ano >= 2030 && (ano - 2030) % 4 === 0;
export const ANOS_CONTINENTAL = (ano) => ano >= 2028 && (ano - 2028) % 4 === 0;
// Mundial de Clubes da FIFA (32 clubes) a cada 4 anos.
export const ANOS_MUNDIAL_CLUBES = (ano) => ano >= 2029 && (ano - 2029) % 4 === 0;

export const POSICOES = {
  GOL: { nome: 'Goleiro', grupo: 'GOL', x: 50, y: 92 },
  ZAG: { nome: 'Zagueiro', grupo: 'DEF', x: 50, y: 76 },
  LE: { nome: 'Lateral-esquerdo', grupo: 'DEF', x: 14, y: 70 },
  LD: { nome: 'Lateral-direito', grupo: 'DEF', x: 86, y: 70 },
  VOL: { nome: 'Volante', grupo: 'MEI', x: 50, y: 61 },
  MC: { nome: 'Meio-campista', grupo: 'MEI', x: 50, y: 47 },
  ME: { nome: 'Meia-esquerda', grupo: 'MEI', x: 16, y: 44 },
  MD: { nome: 'Meia-direita', grupo: 'MEI', x: 84, y: 44 },
  MEI: { nome: 'Meia-atacante', grupo: 'MEI', x: 50, y: 33 },
  PE: { nome: 'Ponta-esquerda', grupo: 'ATA', x: 18, y: 20 },
  PD: { nome: 'Ponta-direita', grupo: 'ATA', x: 82, y: 20 },
  CA: { nome: 'Centroavante', grupo: 'ATA', x: 50, y: 12 },
};

// Gols e assistências por jogo de um titular de OVR 80 num clube mediano.
export const TAXAS = {
  CA: [0.56, 0.14], PE: [0.36, 0.26], PD: [0.36, 0.26], MEI: [0.27, 0.31], ME: [0.18, 0.23], MD: [0.18, 0.23],
  MC: [0.12, 0.18], VOL: [0.05, 0.08], LE: [0.03, 0.13], LD: [0.03, 0.13], ZAG: [0.05, 0.03], GOL: [0, 0.004],
};

// Nomes inventados, por origem. Servem para os rivais e para os outros craques do mundo.
export const NOMES = {
  af: [['Chidi', 'Emeka', 'Tunde', 'Kelechi', 'Obinna', 'Ikenna', 'Femi', 'Kwame', 'Kofi', 'Yaw', 'Sani', 'Uche', 'Dele', 'Nnamdi', 'Segun'],
    ['Adewale', 'Okonkwo', 'Nwosu', 'Olawale', 'Owusu', 'Asante', 'Adjei', 'Ugwu', 'Chukwu', 'Bello', 'Lawal', 'Danso', 'Ofori', 'Amadi', 'Ekwueme', 'Sarpong', 'Oduro', 'Ibekwe']],
  br: [['Davi', 'Enzo', 'Kauã', 'Rafael', 'Thiago', 'Matheus', 'Gabriel', 'Lucas', 'Vitor', 'Caio', 'Pedro', 'Igor', 'Yuri', 'Breno', 'Luan'],
    ['Ferreira', 'Rocha', 'Moraes', 'Teixeira', 'Barbosa', 'Freitas', 'Andrade', 'Pires', 'Nogueira', 'Cardoso', 'Siqueira', 'Damasceno', 'Toledo', 'Vilela', 'Bastos', 'Peixoto', 'Arantes', 'Quintela']],
  es: [['Mateo', 'Santiago', 'Thiago', 'Joaquín', 'Facundo', 'Tomás', 'Bruno', 'Iker', 'Álvaro', 'Nico', 'Julián', 'Lautaro', 'Emiliano', 'Diego', 'Gael'],
    ['Herrera', 'Medina', 'Aguirre', 'Correa', 'Sosa', 'Valdez', 'Romero', 'Paredes', 'Cabrera', 'Ibarra', 'Molina', 'Benítez', 'Ortega', 'Navarro', 'Quiroga', 'Salcedo', 'Arrieta', 'Villalba']],
  en: [['Jack', 'Harry', 'Mason', 'Callum', 'Tyler', 'Jayden', 'Kai', 'Reece', 'Marcus', 'Ethan', 'Noah', 'Owen', 'Liam', 'Rhys', 'Dominic'],
    ['Whitaker', 'Hughes', 'Fletcher', 'Barnes', 'Doyle', 'Okoro', 'Price', 'Holloway', 'Mensah', 'Galloway', 'Thornton', 'Kerr', 'Asante', 'Pembroke', 'Ashworth', 'Boateng', 'Lyle', 'Cartwright']],
  fr: [['Kylian', 'Enzo', 'Hugo', 'Théo', 'Rayan', 'Moussa', 'Ibrahima', 'Lucas', 'Yanis', 'Nathan', 'Mamadou', 'Adrien', 'Malo', 'Désiré', 'Sékou'],
    ['Diallo', 'Mercier', 'Lemaire', 'Camara', 'Fofanou', 'Girard', 'Bonnet', 'Traoré', 'Lefèvre', 'Koné', 'Rousseau', 'Gueye', 'Moreau', 'Sissé', 'Chevalier', 'Bamba', 'Doucouré', 'Faure']],
  de: [['Jonas', 'Leon', 'Florian', 'Niklas', 'Maximilian', 'Felix', 'Lukas', 'Jamal', 'Tim', 'Moritz', 'Elias', 'Paul', 'Malik', 'Finn', 'Noel'],
    ['Brandner', 'Krämer', 'Hoffmann', 'Seidel', 'Vogt', 'Engel', 'Lindner', 'Kühn', 'Zimmer', 'Arnoldt', 'Weigand', 'Fuchs', 'Baumann', 'Ritter', 'Kessler', 'Adebayo', 'Stahl', 'Riedel']],
  it: [['Lorenzo', 'Federico', 'Alessandro', 'Matteo', 'Riccardo', 'Gianluca', 'Nicolò', 'Davide', 'Sandro', 'Pietro', 'Andrea', 'Giacomo', 'Tommaso', 'Samuele', 'Mattia'],
    ['Bassani', 'Ricci', 'Colombo', 'Esposito', 'Mancuso', 'Lombardi', 'Moretti', 'Bellandi', 'Gatto', 'Fabbri', 'Rinaldi', 'Caruso', 'Ferraro', 'Galli', 'Marchetti', 'Pellegatta', 'Vitale', 'Orsini']],
  pt: [['João', 'Rúben', 'Diogo', 'Gonçalo', 'Rafael', 'Tiago', 'Nuno', 'Francisco', 'Bernardo', 'Henrique', 'Rodrigo', 'Afonso', 'Martim', 'Simão', 'Duarte'],
    ['Nóbrega', 'Carvalhal', 'Mendonça', 'Sequeira', 'Gouveia', 'Ramalho', 'Antunes', 'Paixão', 'Quintas', 'Fonseca', 'Calado', 'Lobo', 'Tavares', 'Brito', 'Seabra', 'Matos', 'Couto', 'Barros']],
  nl: [['Daan', 'Sem', 'Jurriën', 'Xavi', 'Ryan', 'Milan', 'Bram', 'Jorrel', 'Quinten', 'Joris', 'Luuk', 'Ruben', 'Thijs', 'Kenneth', 'Wout'],
    ['de Vries', 'van Dijkhuis', 'Bakker', 'Janssen', 'Visser', 'de Jongh', 'Smit', 'Mulder', 'Verbeek', 'Hendriks', 'van Leeuwen', 'Peeters', 'Claes', 'Maes', 'Dekker', 'Vermeulen', 'Brouwer', 'Kloosterman']],
  hr: [['Luka', 'Ivan', 'Marko', 'Josip', 'Mateo', 'Dušan', 'Nikola', 'Lovro', 'Petar', 'Andrej', 'Filip', 'Ante', 'Stefan', 'Mislav', 'Bruno'],
    ['Perić', 'Babić', 'Jurić', 'Kovačević', 'Marić', 'Novak', 'Petrović', 'Vlašić', 'Radić', 'Šimunić', 'Lukić', 'Tomić', 'Ilić', 'Pavlović', 'Grgić', 'Bošnjak', 'Matić', 'Sušac']],
  tr: [['Arda', 'Kerem', 'Emre', 'Barış', 'Ferdi', 'Orkun', 'Yusuf', 'Kaan', 'Mert', 'Semih', 'Oğuz', 'Can', 'Efe', 'Burak', 'Salih'],
    ['Yılmazer', 'Aktaş', 'Kahraman', 'Çelik', 'Demir', 'Şahin', 'Kaya', 'Özdemir', 'Aydın', 'Kılıç', 'Arslan', 'Doğan', 'Yalçın', 'Erdem', 'Toprak', 'Akın', 'Ünlü', 'Koç']],
  nordic: [['Eirik', 'Rasmus', 'Mikkel', 'Oscar', 'Viktor', 'Elias', 'Anton', 'Jens', 'Sander', 'Magnus', 'Isak', 'Emil', 'Kristoffer', 'Andreas', 'Gustav'],
    ['Lindqvist', 'Nygaard', 'Bergström', 'Hjelm', 'Solberg', 'Dahl', 'Eriksson', 'Holm', 'Strand', 'Larsen', 'Østby', 'Sjöberg', 'Nilsen', 'Kvist', 'Berg', 'Lund', 'Haugen', 'Skovgaard']],
  pl: [['Jakub', 'Kacper', 'Piotr', 'Mateusz', 'Szymon', 'Kamil', 'Bartosz', 'Michał', 'Oskar', 'Filip', 'Dawid', 'Tomasz', 'Adrian', 'Igor', 'Wiktor'],
    ['Nowicki', 'Zielonka', 'Kamiński', 'Wójcik', 'Lisowski', 'Krawczyk', 'Mazur', 'Kubiak', 'Grabowski', 'Pawlak', 'Sobczak', 'Bednarz', 'Wróbel', 'Szymczak', 'Dudziak', 'Kowal', 'Zając', 'Frankiewicz']],
  ru: [['Artem', 'Mykola', 'Oleksandr', 'Dmytro', 'Ivan', 'Maksym', 'Nikita', 'Danylo', 'Roman', 'Kirill', 'Yegor', 'Taras', 'Bohdan', 'Ilya', 'Vitaliy'],
    ['Savchenko', 'Melnyk', 'Zabolotny', 'Tkachenko', 'Golubev', 'Morozov', 'Shevchuk', 'Bondarenko', 'Kravets', 'Marchenko', 'Yaremenko', 'Sokolov', 'Belov', 'Zhuk', 'Moroz', 'Lysenko', 'Orlov', 'Karpenko']],
  jp: [['Kaoru', 'Takefusa', 'Ritsu', 'Daichi', 'Wataru', 'Ao', 'Kou', 'Hiroki', 'Takumi', 'Keito', 'Yuito', 'Shuto', 'Sota', 'Haruki', 'Ren'],
    ['Mori', 'Kubota', 'Hayashi', 'Kimura', 'Saito', 'Tanaka', 'Inoue', 'Ueno', 'Matsuda', 'Sasaki', 'Nakamura', 'Suzuki', 'Yamada', 'Ishikawa', 'Fujita', 'Kitano', 'Watanabe', 'Ogawa']],
  kr: [['Heung-min', 'Kang-in', 'Min-jae', 'Hee-chan', 'Jun-ho', 'Seung-ho', 'Jae-sung', 'Gue-sung', 'Ji-sung', 'Woo-yeong', 'Hyun-jun', 'Do-hoon', 'Sang-ho', 'Yong-woo', 'Tae-hwan'],
    ['Son', 'Lee', 'Kim', 'Hwang', 'Paik', 'Jeong', 'Cho', 'Bae', 'Seol', 'Oh', 'Yang', 'Park', 'Hong', 'Jung', 'Ahn', 'Seo', 'Moon', 'Yoon']],
  ar: [['Youssef', 'Hakim', 'Achraf', 'Sofyan', 'Bilal', 'Salem', 'Omar', 'Riyad', 'Ismael', 'Ilias', 'Amine', 'Karim', 'Nayef', 'Feras', 'Rayane'],
    ['El Idrissi', 'Bennani', 'Saidi', 'Mansouri', 'Benali', 'Amrani', 'Al-Harbi', 'Al-Qahtani', 'Benyahia', 'Ziani', 'Hamdi', 'Abdelhamid', 'Belkacem', 'Rahimi', 'Ouazzani', 'Ghanem', 'Zerrouki', 'El Fassi']],
  gr: [['Giorgos', 'Konstantinos', 'Dimitris', 'Christos', 'Vangelis', 'Anastasios', 'Fotis', 'Petros', 'Kostas', 'Manolis', 'Stelios', 'Nikos', 'Pantelis', 'Lefteris', 'Sotiris'],
    ['Papadakis', 'Georgiou', 'Pavlou', 'Manolas', 'Spanos', 'Kostopoulos', 'Vlachos', 'Katsaros', 'Ioannou', 'Mavridis', 'Christodoulou', 'Karras', 'Lambrou', 'Zervas', 'Antoniou', 'Raptis', 'Tsakalos', 'Dimas']],
};
