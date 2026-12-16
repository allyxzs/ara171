.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara171 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara171 demo

grafico:
	./bin/ara171 grafico assets/grafico.svg

serve:
	./bin/ara171 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara171 grafico /tmp/ara171-grafico-check.svg
	diff assets/grafico.svg /tmp/ara171-grafico-check.svg
	./bin/ara171 demo > /dev/null
	./bin/ara171 simular exemplo/negociacao-exemplo.json > /dev/null

clean:
	rm -rf node_modules dist
