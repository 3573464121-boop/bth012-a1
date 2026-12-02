from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, ListFlowable, ListItem
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from pathlib import Path

root = Path(__file__).resolve().parents[1]
output = root / 'DESIGN_DOCUMENT.pdf'
font = Path('C:/Windows/Fonts/arial.ttf')
if font.exists():
    pdfmetrics.registerFont(TTFont('Arial', str(font)))
    base = 'Arial'
else:
    base = 'Helvetica'

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='BodyCustom', parent=styles['BodyText'], fontName=base, fontSize=9.2, leading=11.5, spaceAfter=4))
styles.add(ParagraphStyle(name='HeadingCustom', parent=styles['Heading2'], fontName=base, fontSize=13, leading=16, spaceBefore=7, spaceAfter=4))
styles['Title'].fontName = base
styles['Title'].fontSize = 16

story = [Paragraph('Assignment 1 - Solution Design', styles['Title']), Spacer(1, 3)]
sections = [
('Test specifications', [
'The <b>ShoppingCart</b> class is tested independently from the command-line interface. The tests use fresh products and a fresh cart before each case.',
'Adding one product stores its id, quantity, price and total price. Adding different products creates separate entries. Adding the same product again increases its quantity and total price.',
'Adding a missing product, zero or negative quantity, or more than available stock raises an error. Repeated additions beyond total stock also raise an error.',
'Totals are checked for an empty cart, one item, several quantities, several products, and decimal prices. Empty state, clearing, removing existing items, and removing unknown items are tested.',
'Checkout rejects an empty cart, missing inventory, and insufficient stock. Successful checkout decreases inventory, returns the total and purchased-item count, and clears the cart.',
'<b>addItem</b>, <b>removeItem</b>, and <b>clear</b> return the cart so operations can be chained.'
]),
('Program design', [
'<b>ShoppingCart</b> stores entries in an array. Each entry contains productId, name, price, quantity, and totalPrice.',
'<b>addItem(product, quantity)</b> validates the product, quantity, and stock, then adds or updates an entry. It returns the cart and throws for invalid input.',
'<b>removeItem(productId)</b> removes the matching entry and returns the cart. <b>getItems()</b> returns entries, <b>getTotal()</b> sums prices, <b>isEmpty()</b> reports state, and <b>clear()</b> empties the cart.',
'<b>checkout(products)</b> validates inventory, decreases quantityAvailable, returns the total, purchased-item count, and updated products, then clears the cart.',
'The CLI in <b>src/app.js</b> owns the product list and uses Node readline. Separate functions display products and the cart, select actions, add items, remove items, and process checkout. After each action it returns to the menu; exit closes readline.',
'Business rules stay in ShoppingCart so they can be tested without terminal input. The CLI is a thin interaction layer. Invalid input is reported and the menu remains usable.'
]),
('Assumptions', [
'Prices are numbers displayed to two decimals. The cart is in memory only. A product appears once in the cart; repeated additions increase its quantity. Checkout changes stock only after all entries pass validation.'
])]
for heading, paras in sections:
    story.append(Paragraph(heading, styles['HeadingCustom']))
    for p in paras:
        story.append(Paragraph(p, styles['BodyCustom']))

doc = SimpleDocTemplate(str(output), pagesize=A4, rightMargin=18*mm, leftMargin=18*mm, topMargin=15*mm, bottomMargin=15*mm)
doc.build(story)
print(output)
