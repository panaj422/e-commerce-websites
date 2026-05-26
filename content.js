let contentTitle;
let allProducts = [];

// Read search query from URL
function getSearchQuery() {
    var params = new URLSearchParams(window.location.search);
    return params.get('search') ? params.get('search').toLowerCase() : '';
}

// Wishlist helpers
function getWishlist() {
    return JSON.parse(localStorage.getItem('urbanedge_wishlist') || '[]');
}
function saveWishlist(list) {
    localStorage.setItem('urbanedge_wishlist', JSON.stringify(list));
}
function isWishlisted(id) {
    return getWishlist().includes(String(id));
}
function toggleWishlist(id) {
    var list = getWishlist();
    var sid = String(id);
    if (list.includes(sid)) {
        list = list.filter(function(x){ return x !== sid; });
    } else {
        list.push(sid);
    }
    saveWishlist(list);
    return list.includes(sid);
}

function dynamicClothingSection(ob) {
    let boxDiv = document.createElement("div");
    boxDiv.id = "box";
    boxDiv.style.position = "relative";

    let boxLink = document.createElement("a");
    boxLink.href = "/contentDetails.html?" + ob.id;

    let imgTag = document.createElement("img");
    imgTag.src = ob.preview;

    let detailsDiv = document.createElement("div");
    detailsDiv.id = "details";

    let h3 = document.createElement("h3");
    h3.appendChild(document.createTextNode(ob.name));

    let h4 = document.createElement("h4");
    h4.appendChild(document.createTextNode(ob.brand));

    let h2 = document.createElement("h2");
    h2.appendChild(document.createTextNode("rs  " + ob.price));

    // Wishlist Heart Button
    let heartBtn = document.createElement("button");
    heartBtn.title = "Add to Wishlist";
    heartBtn.style.cssText = "position:absolute;top:10px;right:10px;background:rgba(255,255,255,0.9);border:none;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:1.2em;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.15);z-index:2;";
    heartBtn.innerHTML = isWishlisted(ob.id) ? '❤️' : '🤍';
    heartBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        var added = toggleWishlist(ob.id);
        heartBtn.innerHTML = added ? '❤️' : '🤍';
    });

    boxDiv.appendChild(heartBtn);
    boxDiv.appendChild(boxLink);
    boxLink.appendChild(imgTag);
    boxLink.appendChild(detailsDiv);
    detailsDiv.appendChild(h3);
    detailsDiv.appendChild(h4);
    detailsDiv.appendChild(h2);

    return boxDiv;
}

function applyFilters() {
    var category = document.getElementById('categoryFilter').value;
    var maxPrice = Number(document.getElementById('priceFilter').value);
    var searchQ = getSearchQuery();

    // Also read live search if on page
    var searchLabel = document.getElementById('searchResultLabel');

    var containerClothing = document.getElementById("containerClothing");
    var containerAccessories = document.getElementById("containerAccessories");
    containerClothing.innerHTML = '';
    containerAccessories.innerHTML = '';

    var filtered = allProducts.filter(function(ob) {
        var matchPrice = Number(ob.price) <= maxPrice;
        var matchCat = category === 'all' ||
            (category === 'clothing' && !ob.isAccessory) ||
            (category === 'accessories' && ob.isAccessory);
        var matchSearch = !searchQ || ob.name.toLowerCase().includes(searchQ) || ob.brand.toLowerCase().includes(searchQ);
        return matchPrice && matchCat && matchSearch;
    });

    if (searchQ && searchLabel) {
        searchLabel.innerHTML = '<b>' + filtered.length + '</b> result(s) for "<b>' + searchQ + '</b>"';
    }

    var hasClothing = false, hasAccessory = false;
    filtered.forEach(function(ob) {
        if (ob.isAccessory) {
            containerAccessories.appendChild(dynamicClothingSection(ob));
            hasAccessory = true;
        } else {
            containerClothing.appendChild(dynamicClothingSection(ob));
            hasClothing = true;
        }
    });

    if (!hasClothing) containerClothing.innerHTML = '<div class="noResults">No clothing items found</div>';
    if (!hasAccessory) containerAccessories.innerHTML = '<div class="noResults">No accessories found</div>';
}

// Filter listeners
document.getElementById('priceFilter').addEventListener('input', function() {
    document.getElementById('priceDisplay').innerText = 'Up to Rs ' + this.value;
    applyFilters();
});
document.getElementById('categoryFilter').addEventListener('change', applyFilters);
document.getElementById('resetFilter').addEventListener('click', function() {
    document.getElementById('categoryFilter').value = 'all';
    document.getElementById('priceFilter').value = 5000;
    document.getElementById('priceDisplay').innerText = 'Up to Rs 5000';
    history.replaceState(null, '', 'content.html');
    document.getElementById('searchResultLabel').innerHTML = '';
    applyFilters();
});

// Backend call
let httpRequest = new XMLHttpRequest();
httpRequest.onreadystatechange = function() {
    if (this.readyState === 4) {
        if (this.status == 200) {
            allProducts = JSON.parse(this.responseText);
            contentTitle = allProducts;
            if (document.cookie.indexOf(",counter=") >= 0) {
                var counter = document.cookie.split(",")[1].split("=")[1];
                document.getElementById("badge") && (document.getElementById("badge").innerHTML = counter);
            }
            applyFilters();
        } else {
            console.log("call failed!");
        }
    }
};
httpRequest.open("GET", "https://5d76bf96515d1a0014085cf9.mockapi.io/product", true);
httpRequest.send();
