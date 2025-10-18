import os
from decimal import Decimal

def get_euro_rate() -> Decimal:
    val = os.getenv("EURO_RATE", "1.95583")
    try:
        d = Decimal(val)
        assert d > 0
        return d
    except Exception:
        return Decimal("1.95583")
