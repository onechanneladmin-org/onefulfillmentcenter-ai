import json, time, urllib.request, urllib.parse
HEADS = ["3pl","3pl services","3pl company","third party logistics","fulfillment services","fulfillment company","order fulfillment services",
 "ecommerce fulfillment","dtc fulfillment","shopify fulfillment","b2b fulfillment","wholesale fulfillment","fba prep","fba prep center","amazon prep center",
 "fba replenishment","fnsku labeling","warehousing services","outsourced warehousing","third party warehousing","kitting services","product kitting",
 "pick and pack","pick and pack services","reverse logistics services","reverse logistics company","returns management","returns processing",
 "cross docking","cross dock warehouse","inventory storage","pallet storage","overflow warehouse","subscription box fulfillment","subscription fulfillment",
 "retail fulfillment","edi 3pl","omnichannel fulfillment","3pl pricing","3pl cost","fba prep cost","warehouse storage cost","3pl for","fulfillment for",
 "fba vs","3pl vs","best 3pl","shipbob","shipmonk","flowspace","stord","amz prep","3pl near","3pl in","fulfillment center in","how to choose a 3pl","what is a 3pl"]
out = {}
for h in HEADS:
    u = "https://suggestqueries.google.com/complete/search?" + urllib.parse.urlencode({"client": "firefox", "hl": "en", "gl": "us", "q": h})
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=15)
        out[h] = json.loads(r.read().decode("utf-8", "ignore"))[1]
    except Exception as e:
        out[h] = ["ERROR " + str(e)[:60]]
    time.sleep(0.4)
json.dump(out, open("autocomplete-2026-11-28.json", "w"), indent=1)
for k, v in out.items(): print(k, "=>", "; ".join(v[:10]))
