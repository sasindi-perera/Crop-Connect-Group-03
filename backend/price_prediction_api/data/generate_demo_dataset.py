"""
Generate a clearly labeled DEMONSTRATION historical market price dataset for
Sri Lankan agricultural crops across major districts and seasons.

IMPORTANT:
These records are structured DEMONSTRATION data anchored around typical
Sri Lankan Economic Centre wholesale price bands (e.g. Dambulla DEC, Pettah
Manning, Keppetipola DEC). Replace `data/sri_lanka_market_prices_demo.csv`
with verified HARTI / Department of Agriculture / PMB datasets for
production forecasting.
"""

from pathlib import Path
from datetime import date, timedelta
import numpy as np
import pandas as pd

SEED = 42
rng = np.random.default_rng(SEED)

# crop_name, category, base_lkr_per_kg, varieties
CROPS = [
    ("Tomato", "Vegetables", 195, ["Thilina", "Maheshi", "T-245", "Local Round"]),
    ("Carrot", "Vegetables", 285, ["New Kuroda", "Nantes", "Topweight"]),
    ("Cabbage", "Vegetables", 165, ["Green Coronet", "K-K Cross", "Hercules"]),
    ("Potato", "Tubers & Roots", 355, ["Granola", "Desiree", "Hill Star"]),
    ("Big Onion", "Vegetables", 270, ["Dambulla Selection", "Pusa Red", "Local Red-Skin"]),
    ("Red Onion", "Vegetables", 390, ["Vethalam", "Jaffna Local", "Kalpitiya Selection"]),
    ("Green Chilli", "Spices", 510, ["MI-2", "MI-Green", "MICH-3"]),
    ("Capsicum", "Vegetables", 430, ["CA-8", "Hungarian Yellow", "HYW"]),
    ("Brinjal", "Vegetables", 220, ["Lenairi", "Padagoda", "Thinnevely Purple"]),
    ("Pumpkin", "Vegetables", 130, ["ANJ-Local", "Meemini", "Golden Sweet"]),
    ("Beans", "Vegetables", 315, ["Bandarawela Green", "KWG", "Butter Bean"]),
    ("Cucumber", "Vegetables", 145, ["LY-58", "Green Long", "Salad Local"]),
    ("Beetroot", "Tubers & Roots", 265, ["Crimson Globe", "Detroit Dark Red"]),
    ("Radish", "Tubers & Roots", 155, ["Beeralu White", "Japan Ball"]),
    ("Ladies' Fingers", "Vegetables", 210, ["MI-5", "Haritha", "Local Tender"]),
    ("Bitter Gourd", "Vegetables", 285, ["MC-43", "Thinnevely White", "Matale Green"]),
    ("Snake Gourd", "Vegetables", 195, ["TA-2", "Thinnevely Long", "Local Stripe"]),
    ("Leeks", "Vegetables", 275, ["Large Long Summer", "Up-Country Local"]),
    ("Manioc", "Tubers & Roots", 125, ["MU-51", "Kirikawadi", "Hordi"]),
    ("Sweet Potato", "Tubers & Roots", 160, ["Wariyapola Red", "Shanthi", "CAR-9"]),
    ("Banana", "Fruits", 185, ["Ambul", "Seeni", "Kolikuttu", "Cavendish"]),
    ("Mango", "Fruits", 295, ["Karthakolomban", "TJC", "Willard", "Tom EJC"]),
    ("Papaya", "Fruits", 145, ["Red Lady", "Rathna", "Solo"]),
    ("Pineapple", "Fruits", 340, ["Mauritius", "Kew"]),
    ("Watermelon", "Fruits", 135, ["Sugar Baby", "Black Beauty", "Crimson Sweet"]),
    ("Avocado", "Fruits", 380, ["Pollock", "Booth 7", "Local Butter"]),
    ("Coconut", "Fruits", 140, ["Tall x Tall", "CRIC-60", "King Coconut"]),
    ("Rice", "Grains & Paddy", 220, ["Keeri Samba", "Nadu", "Samba", "Red Kekulu"]),
]

DISTRICTS = {
    "Colombo": (1.12, "Pettah Manning Wholesale Market"),
    "Gampaha": (1.08, "Peliyagoda Manning Terminal"),
    "Kalutara": (1.06, "Panadura Wholesale Hub"),
    "Kandy": (1.04, "Kandy Central Wholesale Market"),
    "Matale": (0.97, "Dambulla Dedicated Economic Centre (DEC)"),
    "Nuwara Eliya": (0.95, "Nuwara Eliya Economic Centre"),
    "Badulla": (0.96, "Keppetipola Dedicated Economic Centre"),
    "Anuradhapura": (0.95, "Thambuthegama Dedicated Economic Centre"),
    "Polonnaruwa": (0.96, "Polonnaruwa Agri Trading Terminal"),
    "Kurunegala": (1.01, "Kurunegala Wholesale Distribution Yard"),
    "Puttalam": (1.00, "Puttalam Agri Hub"),
    "Hambantota": (0.98, "Sooriyawewa / Meegahajandura Exchange"),
    "Galle": (1.05, "Galle Central Bazaar"),
    "Matara": (1.04, "Matara Municipal Wholesale Market"),
    "Ratnapura": (1.03, "Ratnapura Central Town Fair"),
    "Jaffna": (1.06, "Thirunelvely Wholesale Market"),
}

QUALITY_MULT = {"Standard": 1.00, "Good": 1.08, "Premium": 1.18}
CONDITION_MULT = {
    "Fresh Harvest": 1.04,
    "Sorted & Packed": 1.07,
    "Cured / Dry Storage": 1.03,
    "Surplus / Rescue": 0.88,
    "Near-Ripe / Urgent": 0.84,
}
DEMAND_MULT = {"Low": 0.91, "Moderate": 1.00, "High": 1.11}

def month_to_season(month: int) -> tuple[str, float]:
    # Maha: Sep-Mar | Yala: Apr-Aug (inter-monsoon supply shifts)
    if month in (10, 11, 12, 1):
        return "Maha", 1.04
    if month in (5, 6, 7):
        return "Yala", 0.96
    return "Inter-Monsoon", 1.01

def main() -> None:
    rows = []
    start_date = date.today() - timedelta(days=365)

    district_names = list(DISTRICTS.keys())
    qualities = list(QUALITY_MULT.keys())
    conditions = list(CONDITION_MULT.keys())
    demands = list(DEMAND_MULT.keys())

    # Generate ~2,800 balanced historical demonstration records
    for i in range(2800):
        crop_name, category, base_price, varieties = CROPS[i % len(CROPS)]
        variety = str(rng.choice(varieties))
        district = str(rng.choice(district_names))
        dist_mult, market_centre = DISTRICTS[district]
        quality = str(rng.choice(qualities, p=[0.35, 0.45, 0.20]))
        condition = str(rng.choice(conditions, p=[0.35, 0.25, 0.15, 0.15, 0.10]))
        demand = str(rng.choice(demands, p=[0.22, 0.50, 0.28]))
        day_offset = int(rng.integers(0, 365))
        rec_date = start_date + timedelta(days=day_offset)
        month = rec_date.month
        season, season_mult = month_to_season(month)
        quantity_kg = int(rng.choice([250, 500, 800, 1200, 1500, 2000, 3000, 4500]))

        # Bulk volume adjustment
        if quantity_kg >= 2500:
            qty_mult = 0.96
        elif quantity_kg <= 500:
            qty_mult = 1.03
        else:
            qty_mult = 1.00

        noise = float(rng.normal(1.0, 0.035))
        price = (
            base_price
            * dist_mult
            * QUALITY_MULT[quality]
            * CONDITION_MULT[condition]
            * DEMAND_MULT[demand]
            * season_mult
            * qty_mult
            * noise
        )
        price = round(max(40.0, price), 2)

        rows.append(
            {
                "date": rec_date.isoformat(),
                "month": month,
                "season": season,
                "crop_name": crop_name,
                "category": category,
                "variety": variety,
                "district": district,
                "market_centre": market_centre,
                "quantity_kg": quantity_kg,
                "quality": quality,
                "crop_condition": condition,
                "market_demand": demand,
                "price_lkr_per_kg": price,
                "data_source": "DEMO_SYNTHETIC_SL_BENCHMARK",
            }
        )

    out_dir = Path(__file__).parent / "data"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / "sri_lanka_market_prices_demo.csv"
    df = pd.DataFrame(rows)
    df.to_csv(out_path, index=False)
    print(f"Generated {len(df)} demo records -> {out_path}")

if __name__ == "__main__":
    main()
