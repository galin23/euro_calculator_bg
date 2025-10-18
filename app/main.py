from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from decimal import Decimal, ROUND_HALF_UP
from .config import get_euro_rate

app = FastAPI(title="EuroCalculatorBG")
templates = Jinja2Templates(directory="app/templates")
app.mount("/static", StaticFiles(directory="app/static"), name="static")

@app.get("/", response_class=HTMLResponse)
def index(request: Request):
    return templates.TemplateResponse("index.html", {
        "request": request,
        "euro_rate": str(get_euro_rate())
    })

@app.get("/config")
def config():
    return JSONResponse({"euro_rate": str(get_euro_rate())})

@app.get("/calc")
def calc(total_eur: str = "0", total_bgn: str = "0", pay_eur: str = "0", pay_bgn: str = "0"):
    rate = get_euro_rate()
    q = Decimal("0.01")

    def as_dec(x: str) -> Decimal:
        x = (x or "").strip().replace(",", ".")
        return Decimal(x) if x else Decimal(0)

    total_eur_in = as_dec(total_eur)
    total_bgn_in = as_dec(total_bgn)
    pay_eur_in  = as_dec(pay_eur)
    pay_bgn_in  = as_dec(pay_bgn)

    total_eur_final = total_eur_in if total_eur_in > 0 else (total_bgn_in / rate)
    paid_eur = pay_eur_in + (pay_bgn_in / rate)
    change_eur = (paid_eur - total_eur_final).quantize(q, rounding=ROUND_HALF_UP)
    change_bgn = (change_eur * rate).quantize(q, rounding=ROUND_HALF_UP)

    return {
        "rate": str(rate),
        "total_eur": str(total_eur_final.quantize(q, rounding=ROUND_HALF_UP)),
        "paid_eur": str(paid_eur.quantize(q, rounding=ROUND_HALF_UP)),
        "change_eur": str(change_eur),
        "change_bgn": str(change_bgn),
        "status": "due" if change_eur < 0 else "ok"
    }
