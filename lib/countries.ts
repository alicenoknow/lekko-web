import { txt } from '@/nls/texts';

export const COUNTRIES: Record<string, string> = txt.countries;

// Retired codes that saved answers may still contain.
const LEGACY_COUNTRY_CODES: Record<string, string> = {
    GAZ: 'PSE',
    ROM: 'ROU',
    TMP: 'TLS',
    ZAR: 'COD',
};

// Kosovo has no ISO code; the flag library knows it as XK.
const FLAG_CODES: Record<string, string> = {
    XKX: 'XK',
};

function currentCountryCode(code: string): string {
    return LEGACY_COUNTRY_CODES[code] ?? code;
}

export function countryName(code: string): string {
    return COUNTRIES[currentCountryCode(code)] ?? code;
}

export function countryFlagCode(code: string): string {
    const current = currentCountryCode(code);
    return FLAG_CODES[current] ?? current;
}

// World Athletics uses federation codes; the flag library uses ISO codes.
// Modern aliases from https://github.com/mledoze/countries.
const ATHLETICS_FLAG_CODES: Record<string, string> = {
    ALG: 'DZA',
    ANG: 'AGO',
    ANT: 'ATG',
    ARU: 'ABW',
    ASA: 'ASM',
    BAH: 'BHS',
    BAN: 'BGD',
    BAR: 'BRB',
    BER: 'BMU',
    BHU: 'BTN',
    BIZ: 'BLZ',
    BOT: 'BWA',
    BRN: 'BHR',
    BRU: 'BRN',
    BUL: 'BGR',
    BUR: 'BFA',
    CAM: 'KHM',
    CAY: 'CYM',
    CGO: 'COG',
    CHA: 'TCD',
    CHI: 'CHL',
    CRC: 'CRI',
    CRO: 'HRV',
    DEN: 'DNK',
    ESA: 'SLV',
    FIJ: 'FJI',
    FRG: 'DEU',
    GAM: 'GMB',
    GBS: 'GNB',
    GEQ: 'GNQ',
    GER: 'DEU',
    GRE: 'GRC',
    GRN: 'GRD',
    GUA: 'GTM',
    GUI: 'GIN',
    HAI: 'HTI',
    HON: 'HND',
    INA: 'IDN',
    IRI: 'IRN',
    ISV: 'VIR',
    IVB: 'VGB',
    KOS: 'XK',
    KSA: 'SAU',
    KUW: 'KWT',
    LAT: 'LVA',
    LBA: 'LBY',
    LES: 'LSO',
    MAD: 'MDG',
    MAS: 'MYS',
    MAW: 'MWI',
    MGL: 'MNG',
    MON: 'MCO',
    MRI: 'MUS',
    MTN: 'MRT',
    MYA: 'MMR',
    NCA: 'NIC',
    NED: 'NLD',
    NEP: 'NPL',
    NGR: 'NGA',
    NIG: 'NER',
    OMA: 'OMN',
    PAR: 'PRY',
    PHI: 'PHL',
    PLE: 'PSE',
    POR: 'PRT',
    PUR: 'PRI',
    RSA: 'ZAF',
    SAM: 'WSM',
    SEY: 'SYC',
    SKN: 'KNA',
    SLO: 'SVN',
    SOL: 'SLB',
    SRI: 'LKA',
    SUD: 'SDN',
    SUI: 'CHE',
    TAN: 'TZA',
    TCH: 'CZE',
    TGA: 'TON',
    TOG: 'TGO',
    TPE: 'TWN',
    UAE: 'ARE',
    URU: 'URY',
    VAN: 'VUT',
    VIE: 'VNM',
    VIN: 'VCT',
    ZAM: 'ZMB',
    ZIM: 'ZWE',
};

export function athleticsFlagCode(code: string): string {
    return ATHLETICS_FLAG_CODES[code] ?? code;
}

function normalize(value: string): string {
    return value
        .toLocaleLowerCase('pl')
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/ł/g, 'l')
        .trim();
}

/** Country codes whose code or Polish name contains the query (case- and accent-insensitive). */
export function filterCountryCodes(query: string): string[] {
    const q = normalize(query);
    return Object.entries(COUNTRIES)
        .filter(
            ([code, name]) =>
                !q || normalize(code).includes(q) || normalize(name).includes(q)
        )
        .map(([code]) => code);
}
