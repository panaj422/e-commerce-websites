function getWishlist() {
    return JSON.parse(localStorage.getItem('urbanedge_wishlist') || '[]');
}
function removeFromWishlist(id) {
    var list = getWishlist().filter(function(x){ return x !== String(id); });
    localStorage.setItem('urbanedge_wishlist', JSON.stringify(list));
}

var wishlistIds = getWishlist();
var grid = document.getElementById('wishlistGrid');

if (wishlistIds.length === 0) {
    grid.innerHTML = '<div class="emptyMsg">Your wishlist is empty. <a href="content.html">Shop now!</a></div>';
} else {
    var httpRequest = new XMLHttpRequest();
    httpRequest.onreadystatechange = function() {
        if (this.readyState === 4 && this.status === 200) {
            var products = JSON.parse(this.responseText);
            var wished = products.filter(function(p){ return wishlistIds.includes(String(p.id)); });

            if (wished.length === 0) {
                grid.innerHTML = '<div class="emptyMsg">No matching items. <a href="content.html">Shop now!</a></div>';
                return;
            }

            wished.forEach(function(ob) {
                var card = document.createElement('div');
                card.className = 'wishlistCard';

                card.innerHTML =
                    '<a href="contentDetails.html?' + ob.id + '"><img src="' + ob.preview + '" alt="' + ob.name + '"></a>' +
                    '<button class="removeBtn" title="Remove from wishlist">❌</button>' +
                    '<div class="info"><h3>' + ob.name + '</h3><h4>' + ob.brand + '</h4><h2>Rs ' + ob.price + '</h2></div>' +
                    '<button class="addCartBtn">Add to Cart</button>';

                card.querySelector('.removeBtn').addEventListener('click', function() {
                    removeFromWishlist(ob.id);
                    card.remove();
                    if (grid.querySelectorAll('.wishlistCard').length === 0) {
                        grid.innerHTML = '<div class="emptyMsg">Your wishlist is empty. <a href="content.html">Shop now!</a></div>';
                    }
                });

                card.querySelector('.addCartBtn').addEventListener('click', function() {
                    var order = ob.id + " ";
                    var counter = 1;
                    if (document.cookie.indexOf(',counter=') >= 0) {
                        order = ob.id + " " + document.cookie.split(',')[0].split('=')[1];
                        counter = Number(document.cookie.split(',')[1].split('=')[1]) + 1;
                    }
                    document.cookie = "orderId=" + order + ",counter=" + counter;
                    var badge = document.getElementById("badge");
                    if (badge) badge.innerHTML = counter;
                    this.innerText = '✅ Added!';
                    setTimeout(() => { this.innerText = 'Add to Cart'; }, 1500);
                });

                grid.appendChild(card);
            });
        }
    };
    httpRequest.open('GET', 'https://5d76bf96515d1a0014085cf9.mockapi.io/product', true);
    httpRequest.send();
}
