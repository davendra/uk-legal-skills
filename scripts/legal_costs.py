"""Reconcile a GBP spending estimate with tax rates supplied by the user."""
import argparse
from decimal import Decimal, ROUND_HALF_UP
import json
import re

PENNY = Decimal('0.01')


def number(value):
    if not re.fullmatch(r'[0-9]{1,15}(?:\.[0-9]{1,2})?', value):
        raise argparse.ArgumentTypeError('Use a non-negative decimal with up to two decimal places')
    return Decimal(value)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--net', nargs=2, action='append', type=number,
                        metavar=('POUNDS', 'PERCENT'), default=[],
                        help='Net fee and applicable tax percentage, repeat for each amount')
    parser.add_argument('--gross', action='append', type=number, metavar='POUNDS', default=[],
                        help='Final amount including any tax, repeat for each amount')
    args = parser.parse_args()
    if not args.net and not args.gross:
        parser.error('Supply at least one amount')
    rows = []
    total = Decimal('0.00')
    for amount, rate in args.net:
        if rate > 100:
            parser.error('Tax percentage must be between 0 and 100')
        tax = (amount * rate / 100).quantize(PENNY, rounding=ROUND_HALF_UP)
        rows.append(dict(net=f'{amount:.2f}', percent=str(rate), tax=f'{tax:.2f}',
                         gross=f'{amount+tax:.2f}'))
        total += amount + tax
    for amount in args.gross:
        rows.append(dict(gross=f'{amount:.2f}'))
        total += amount
    print(json.dumps(dict(currency='GBP', lines=rows, estimatedSpend=f'{total:.2f}'), indent=2))


if __name__ == '__main__':
    main()
