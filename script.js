let tabla = [];
let feher_koze = true;
let kivalasztott_mezo = null;

function tabla_init() {
    tabla = [];
    
    for (let i = 0; i < 8; i++) {
        tabla[i] = [];
        for (let j = 0; j < 8; j++) {
            tabla[i][j] = null;
        }
    }
    
    // Fekete figurak
    tabla[0][0] = "BR"; 
    tabla[0][1] = "BN";
    tabla[0][2] = "BB";
    tabla[0][3] = "BQ";
    tabla[0][4] = "BK";
    tabla[0][5] = "BB";
    tabla[0][6] = "BN";
    tabla[0][7] = "BR";
    
    // Fekete gyalogok
    for (let i = 0; i < 8; i++) {
        tabla[1][i] = "BP";
    }
    
    // Feher gyalogok
    for (let i = 0; i < 8; i++) {
        tabla[6][i] = "WP";
    }
    
    // Feher figurak
    tabla[7][0] = "WR";
    tabla[7][1] = "WN";
    tabla[7][2] = "WB";
    tabla[7][3] = "WQ";
    tabla[7][4] = "WK";
    tabla[7][5] = "WB";
    tabla[7][6] = "WN";
    tabla[7][7] = "WR";
}

// Figura szimboluma
function figura_szoveg(figura) {
    let szimbolumok = {
        "WP": "♙", "WN": "♘", "WB": "♗", "WR": "♖", "WQ": "♕", "WK": "♔",
        "BP": "♟", "BN": "♞", "BB": "♝", "BR": "♜", "BQ": "♛", "BK": "♚"
    };
    return szimbolumok[figura] || "";
}

function tabla_rajzol() {
    let html = "";
    
    for (let sor = 0; sor < 8; sor++) {
        for (let oszlop = 0; oszlop < 8; oszlop++) {
            let figura = tabla[sor][oszlop];
            let classes = "square " + ((sor + oszlop) % 2 === 0 ? "white-square" : "black-square");
            if (kivalasztott_mezo && kivalasztott_mezo.sor === sor && kivalasztott_mezo.oszlop === oszlop) {
                classes += " selected";
            }
            if (kivalasztott_mezo && erveny_lepes(kivalasztott_mezo.sor, kivalasztott_mezo.oszlop, sor, oszlop)) {
                classes += " possible-move";
            }
            if (figura && figura[0] === "B") {
                classes += " black-piece";
            }

            let mezo_html = `<div class="${classes}" onclick="mezo_kattintas(${sor}, ${oszlop})">${figura ? figura_szoveg(figura) : ""}</div>`;

            html += mezo_html;
        }
    }
    
    document.getElementById("chessboard").innerHTML = html;
}

function mezo_kattintas(sor, oszlop) {
    let figura = tabla[sor][oszlop];

    if (kivalasztott_mezo) {
        if (kivalasztott_mezo.sor === sor && kivalasztott_mezo.oszlop === oszlop) {
            kivalasztott_mezo = null;
            tabla_rajzol();
            kor_kijelzes();
            return;
        }

        if (erveny_lepes(kivalasztott_mezo.sor, kivalasztott_mezo.oszlop, sor, oszlop)) {
            tabla[sor][oszlop] = tabla[kivalasztott_mezo.sor][kivalasztott_mezo.oszlop];
            tabla[kivalasztott_mezo.sor][kivalasztott_mezo.oszlop] = null;
            kivalasztott_mezo = null;
            feher_koze = !feher_koze;
            tabla_rajzol();
            kor_kijelzes();
            return;
        }
    }

    if (figura) {
        let feher_figura = figura[0] === "W";
        if (feher_figura === feher_koze) {
            kivalasztott_mezo = { sor: sor, oszlop: oszlop };
            tabla_rajzol();
        }
    }

    kor_kijelzes();
}

function erveny_lepes(sor1, oszlop1, sor2, oszlop2) {
    if (sor2 < 0 || sor2 >= 8 || oszlop2 < 0 || oszlop2 >= 8) return false;
    
    let figura = tabla[sor1][oszlop1];
    let celfigura = tabla[sor2][oszlop2];
    
    if (celfigura && celfigura[0] === figura[0]) return false;
    
    let figuratype = figura[1];

    if (figuratype === "P") {
        let irany = figura[0] === "W" ? -1 : 1;
        let startsora = figura[0] === "W" ? 6 : 1;
        

        if (oszlop1 === oszlop2 && !celfigura) {
            if (sor2 === sor1 + irany) return true;
            if (sor1 === startsora && sor2 === sor1 + 2 * irany && !tabla[sor1 + irany][oszlop2]) return true;
        }
        
        // Utas atloban
        if (Math.abs(oszlop2 - oszlop1) === 1 && sor2 === sor1 + irany && celfigura) return true;
        
        return false;
    }
    
    // Huszar
    if (figuratype === "N") {
        let sorkulonb = Math.abs(sor2 - sor1);
        let oszlopkulonb = Math.abs(oszlop2 - oszlop1);
        return (sorkulonb === 2 && oszlopkulonb === 1) || (sorkulonb === 1 && oszlopkulonb === 2);
    }
    
    // Futo
    if (figuratype === "B") {
        if (Math.abs(sor2 - sor1) !== Math.abs(oszlop2 - oszlop1)) return false;
        return utvonal_szabad(sor1, oszlop1, sor2, oszlop2);
    }
    
    // Bastya
    if (figuratype === "R") {
        if (sor1 !== sor2 && oszlop1 !== oszlop2) return false;
        return utvonal_szabad(sor1, oszlop1, sor2, oszlop2);
    }
    
    // Kiralyno
    if (figuratype === "Q") {
        if (sor1 !== sor2 && oszlop1 !== oszlop2 && Math.abs(sor2 - sor1) !== Math.abs(oszlop2 - oszlop1)) return false;
        return utvonal_szabad(sor1, oszlop1, sor2, oszlop2);
    }
    
    // Kiraly
    if (figuratype === "K") {
        return Math.abs(sor2 - sor1) <= 1 && Math.abs(oszlop2 - oszlop1) <= 1;
    }
    
    return false;
}


function utvonal_szabad(sor1, oszlop1, sor2, oszlop2) {
    let sorirany = sor2 > sor1 ? 1 : (sor2 < sor1 ? -1 : 0);
    let oszlopirany = oszlop2 > oszlop1 ? 1 : (oszlop2 < oszlop1 ? -1 : 0);
    
    let sor = sor1 + sorirany;
    let oszlop = oszlop1 + oszlopirany;
    
    while (sor !== sor2 || oszlop !== oszlop2) {
        if (tabla[sor][oszlop] !== null) return false;
        sor += sorirany;
        oszlop += oszlopirany;
    }
    
    return true;
}


function kor_kijelzes() {
    let szoveg = feher_koze ? "Fehér játékos köre" : "Fekete játékos köre";
    document.getElementById("lepesmutato").innerHTML = szoveg;
}


function tabla_ujra() {
    tabla_init();
    kivalasztott_mezo = null;
    feher_koze = true;
    tabla_rajzol();
    kor_kijelzes();
}


function page_init() {
    feher_koze = true;
    kivalasztott_mezo = null;

    tabla_init();
    tabla_rajzol();
    kor_kijelzes();

    let restartButton = document.getElementById("restart-button");
    if (restartButton) {
        restartButton.addEventListener("click", tabla_ujra);
    }
}


window.onload = page_init;
