# Build, check, and publish the book. The engine is bookkit, a checkout beside this
# repository (see book.config.ts).
#   make dev       build the working tree, serve http://localhost:4400, rebuild on change
#   make build     strict build of the working tree into _site/
#   make test      the type check and the tests
#   make og        draw the link-preview images again after a change of cover or title
#   make check     build from the last commit, then load every page in a browser
#   make deploy    strict build from the last commit, check, publish
#   make worktree N=figures   a checkout of its own on branch draft/figures;
#                             `make unworktree N=figures` removes it once merged
# A published build reads the last commit, never the working tree, so a lecture that is
# still being ported is not published half done.

HOST ?= changkunde
DEST ?= /www/changkun.de/public-relations/
BASE ?= /public-relations/
SNAPSHOT ?= .cache/snapshot
BOOKKIT = node node_modules/bookkit/bin/bookkit.ts

node_modules: package.json
	npm install

dev: node_modules
	npm run dev

build: node_modules
	npm run build

test: node_modules
	npm run typecheck
	npm test

og: node_modules
	$(BOOKKIT) og-image zh
	$(BOOKKIT) og-image en

snapshot: node_modules
	rm -rf $(SNAPSHOT) && mkdir -p $(SNAPSHOT)
	git archive HEAD | tar -x -C $(SNAPSHOT)
	ln -s $(CURDIR)/node_modules $(SNAPSHOT)/node_modules

site: snapshot
	cd $(SNAPSHOT) && $(BOOKKIT) build --out $(CURDIR)/_site

check: test site
	$(BOOKKIT) shots --all
	$(BOOKKIT) sweep zh/index.html zh/history/02-theory.html en/index.html en/history/02-theory.html --base $(BASE)
	$(BOOKKIT) bounce zh/history/02-theory.html --base $(BASE)
	node tools/lastline.ts
	python3 tools/check_text.py _site
	cd $(SNAPSHOT) && python3 tools/check_en.py && python3 tools/check_numbers.py

deploy: check
	rsync -az --delete _site/ $(HOST):$(DEST)
	@echo "published to https://changkun.de/public-relations/"

WORKTREES ?= $(abspath $(CURDIR)/../.worktrees)
worktree: node_modules
	@test -n "$(N)" || (echo "usage: make worktree N=figures" && exit 1)
	git worktree add -q -b draft/$(N) $(WORKTREES)/pr-$(N) HEAD
	ln -s $(CURDIR)/node_modules $(WORKTREES)/pr-$(N)/node_modules
	@echo "$(WORKTREES)/pr-$(N) on branch draft/$(N)"

unworktree:
	@test -n "$(N)" || (echo "usage: make unworktree N=figures" && exit 1)
	rm -f $(WORKTREES)/pr-$(N)/node_modules
	git worktree remove --force $(WORKTREES)/pr-$(N)
	git branch -q -D draft/$(N)

.PHONY: dev build test og snapshot site check deploy worktree unworktree
