/**
 * Interactions front-end (vanilla JS) :
 * 1. Menu mobile accessible
 * 2. Génération et filtrage des cartes d'alternatives (alternatives.html)
 * 3. Validation du formulaire de demande d'échantillon de démonstration (pro.html)
 */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    initMobileNav();
    initAlternativesCatalog();
    initSampleForm();
  });

  /* ------------------------------------------------------------------------
     1. Navigation mobile accessible
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) {
      return;
    }

    function setNavState(isOpen) {
      nav.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute(
        "aria-label",
        isOpen ? "Fermer le menu de navigation" : "Ouvrir le menu de navigation"
      );
    }

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      setNavState(!expanded);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setNavState(false);
        toggle.focus();
      }
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a") && nav.classList.contains("is-open")) {
        setNavState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Rendu des cartes d'alternatives depuis window.ALTERNATIVES_DATA
     ------------------------------------------------------------------------ */
  function initAlternativesCatalog() {
    var container = document.getElementById("alternatives-list");
    if (!container || !Array.isArray(window.ALTERNATIVES_DATA)) {
      return;
    }

    var countEl = document.getElementById("alternatives-count");
    var filterButtons = document.querySelectorAll("[data-filter]");
    var currentFilter = "all";

    function createSpecRow(label, value) {
      var row = document.createElement("div");
      row.className = "alt-specs__row";

      var dt = document.createElement("dt");
      dt.textContent = label;

      var dd = document.createElement("dd");
      dd.textContent = value;

      row.appendChild(dt);
      row.appendChild(dd);
      return row;
    }

    function createMetaBox(label, value) {
      var box = document.createElement("div");
      box.className = "alt-meta-box";

      var labelEl = document.createElement("span");
      labelEl.className = "alt-meta-box__label";
      labelEl.textContent = label;

      var valueEl = document.createElement("span");
      valueEl.className = "alt-meta-box__value";
      valueEl.textContent = value;

      box.appendChild(labelEl);
      box.appendChild(valueEl);
      return box;
    }

    function renderAlternatives(filter) {
      var items = window.ALTERNATIVES_DATA.filter(function (item) {
        return filter === "all" || item.categorie === filter;
      });

      container.innerHTML = "";

      items.forEach(function (item) {
        var card = document.createElement("article");
        card.className = "alt-card";
        card.setAttribute("aria-labelledby", "title-" + item.id);

        // En-tête de la carte
        var top = document.createElement("div");
        top.className = "alt-card__top";

        var headingRow = document.createElement("div");
        headingRow.className = "alt-card__heading-row";

        var replaced = document.createElement("p");
        replaced.className = "alt-card__replaced";
        replaced.textContent = "Produit remplacé : " + item.produitRemplace;

        var badge = document.createElement("span");
        badge.className =
          "badge " +
          (item.badgeType === "validate" ? "badge--validate" : "badge--study");
        badge.textContent = item.niveauValidation;

        headingRow.appendChild(replaced);
        headingRow.appendChild(badge);

        var title = document.createElement("h2");
        title.className = "alt-card__title";
        title.id = "title-" + item.id;
        title.textContent = item.alternativeEtudiee;

        top.appendChild(headingRow);
        top.appendChild(title);

        // Corps de la carte
        var body = document.createElement("div");
        body.className = "alt-card__body";

        var dl = document.createElement("dl");
        dl.className = "alt-specs";
        dl.appendChild(createSpecRow("Produit remplacé", item.produitRemplace));
        dl.appendChild(createSpecRow("Alternative étudiée", item.alternativeEtudiee));
        dl.appendChild(createSpecRow("Composition", item.composition));
        dl.appendChild(createSpecRow("Usage", item.usage));
        dl.appendChild(createSpecRow("Avantages possibles", item.avantagesPossibles));
        dl.appendChild(createSpecRow("Limites", item.limites));

        var metaGrid = document.createElement("div");
        metaGrid.className = "alt-meta-grid";
        metaGrid.appendChild(createMetaBox("Coût estimatif", item.coutEstimatif));
        metaGrid.appendChild(createMetaBox("Source", item.source));
        metaGrid.appendChild(createMetaBox("Niveau de validation", item.niveauValidation));

        body.appendChild(dl);
        body.appendChild(metaGrid);

        card.appendChild(top);
        card.appendChild(body);
        container.appendChild(card);
      });

      if (countEl) {
        var suffix = items.length > 1 ? " alternatives affichées" : " alternative affichée";
        countEl.textContent = items.length + suffix;
      }
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        currentFilter = button.getAttribute("data-filter") || "all";
        filterButtons.forEach(function (btn) {
          btn.setAttribute("aria-pressed", String(btn === button));
        });
        renderAlternatives(currentFilter);
      });
    });

    renderAlternatives(currentFilter);
  }

  /* ------------------------------------------------------------------------
     3. Validation du formulaire B2B de démonstration (pro.html)
     ------------------------------------------------------------------------ */
  function initSampleForm() {
    var form = document.getElementById("sample-form");
    if (!form) {
      return;
    }

    var statusBox = document.getElementById("form-status");
    var fields = {
      name: {
        input: form.elements.name,
        errorEl: document.getElementById("error-name"),
        validate: function (val) {
          if (!val) {
            return "Veuillez indiquer votre nom complet.";
          }
          if (val.length < 2) {
            return "Veuillez saisir au moins 2 caractères.";
          }
          return "";
        }
      },
      establishment: {
        input: form.elements.establishment,
        errorEl: document.getElementById("error-establishment"),
        validate: function (val) {
          if (!val) {
            return "Veuillez indiquer le nom de votre établissement.";
          }
          return "";
        }
      },
      type: {
        input: form.elements.type,
        errorEl: document.getElementById("error-type"),
        validate: function (val) {
          if (!val) {
            return "Veuillez sélectionner un type d'établissement.";
          }
          return "";
        }
      },
      email: {
        input: form.elements.email,
        errorEl: document.getElementById("error-email"),
        validate: function (val) {
          if (!val) {
            return "Veuillez renseigner votre adresse e-mail professionnelle.";
          }
          var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
          if (!emailRegex.test(val)) {
            return "Veuillez saisir une adresse e-mail valide (ex. nom@etablissement.ma).";
          }
          return "";
        }
      },
      phone: {
        input: form.elements.phone,
        errorEl: document.getElementById("error-phone"),
        validate: function (val) {
          if (!val) {
            return "Veuillez indiquer un numéro de téléphone.";
          }
          var digits = val.replace(/[\s().+-]/g, "");
          if (!/^\d{8,15}$/.test(digits)) {
            return "Veuillez saisir un numéro de téléphone valide (8 à 15 chiffres).";
          }
          return "";
        }
      },
      message: {
        input: form.elements.message,
        errorEl: document.getElementById("error-message"),
        validate: function (val) {
          if (!val) {
            return "Veuillez préciser votre besoin ou vos questions.";
          }
          if (val.length < 10) {
            return "Veuillez rédiger un message d'au moins 10 caractères.";
          }
          return "";
        }
      }
    };

    function validateField(key) {
      var field = fields[key];
      if (!field || !field.input) {
        return true;
      }
      var value = field.input.value.trim();
      var errorMessage = field.validate(value);

      if (errorMessage) {
        field.input.setAttribute("aria-invalid", "true");
        if (field.errorEl) {
          field.errorEl.textContent = errorMessage;
        }
        return false;
      }

      field.input.removeAttribute("aria-invalid");
      if (field.errorEl) {
        field.errorEl.textContent = "";
      }
      return true;
    }

    // Validation en direct après modification
    Object.keys(fields).forEach(function (key) {
      var input = fields[key].input;
      if (!input) {
        return;
      }
      input.addEventListener("blur", function () {
        validateField(key);
      });
      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") {
          validateField(key);
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var firstInvalidInput = null;
      var allValid = true;

      Object.keys(fields).forEach(function (key) {
        var valid = validateField(key);
        if (!valid) {
          allValid = false;
          if (!firstInvalidInput) {
            firstInvalidInput = fields[key].input;
          }
        }
      });

      if (!statusBox) {
        return;
      }

      if (!allValid) {
        statusBox.hidden = false;
        statusBox.className = "form-status form-status--error";
        statusBox.innerHTML =
          "<h3>Formulaire incomplet</h3>" +
          "<p>Veuillez corriger les champs signalés avant de valider votre demande.</p>";
        if (firstInvalidInput) {
          firstInvalidInput.focus();
        }
        return;
      }

      var submittedName = fields.name.input.value.trim();
      var submittedEstablishment = fields.establishment.input.value.trim();

      statusBox.hidden = false;
      statusBox.className = "form-status form-status--success";
      statusBox.innerHTML = "";

      var heading = document.createElement("h3");
      heading.textContent = "Démonstration validée — aucune donnée n'a été envoyée";

      var body = document.createElement("p");
      body.textContent =
        "Merci " +
        submittedName +
        " (" +
        submittedEstablishment +
        "). Ce formulaire fait partie d'une maquette statique de démonstration : aucune demande n'est transmise ni enregistrée à ce stade du projet.";

      statusBox.appendChild(heading);
      statusBox.appendChild(body);
      statusBox.focus();

      form.reset();
    });
  }
})();
