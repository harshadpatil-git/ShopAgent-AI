import pandas as pd
import sys
sys.stdout.reconfigure(encoding='utf-8')

df = pd.read_csv('dataset.csv.xls')
print(f'Shape: {df.shape}')
print(f'\nColumns: {list(df.columns)}')
print(f'\nUnique cat_1: {df["category_1"].nunique()}')
print(df['category_1'].value_counts())
print(f'\nUnique cat_2: {df["category_2"].nunique()}')
print(df['category_2'].value_counts().head(20))
print(f'\nUnique cat_3: {df["category_3"].nunique()}')
print(df['category_3'].value_counts().head(30))
print(f'\nSample selling_price: {df["selling_price"].head(10).tolist()}')
print(f'\nNull counts:\n{df.isnull().sum()}')
